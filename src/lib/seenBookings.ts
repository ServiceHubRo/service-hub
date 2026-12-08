import { storage } from './storage';

/**
 * Which bookings confirmed on the spot (T28a) the shop has already seen on this device. A request
 * waits for the shop's answer, so it counts as new until answered; a booking confirmed instantly
 * needs no answer and would arrive unnoticed, so it counts as new until Programate shows it.
 * Kept per shop in this browser (the shop's own screens, never sent anywhere); only bookings made
 * after the first use on this device count, so an existing list never lights up at once.
 */
export interface SeenBookings {
  since: number;
  ids: string[];
}

interface Candidate {
  id: string;
  status: string;
  source?: string | null;
  created_at: string;
  confirmed_at: string | null;
}

const KEEP = 200;
/** A confirmation written in the same transaction as the request is at most seconds after it. */
const INSTANT_MS = 5000;

const key = (shopId: string) => `sh_seen_bookings:${shopId}`;

export function readSeen(shopId: string, now: number = Date.now()): SeenBookings {
  try {
    const raw = storage.get(key(shopId));
    const parsed = raw ? (JSON.parse(raw) as Partial<SeenBookings>) : null;
    if (parsed && typeof parsed.since === 'number' && Array.isArray(parsed.ids)) {
      return { since: parsed.since, ids: parsed.ids.filter((id): id is string => typeof id === 'string') };
    }
  } catch {
    // a damaged value starts again below
  }
  const fresh: SeenBookings = { since: now, ids: [] };
  storage.set(key(shopId), JSON.stringify(fresh));
  return fresh;
}

export function addSeen(shopId: string, seen: SeenBookings, ids: readonly string[]): SeenBookings {
  const next: SeenBookings = { since: seen.since, ids: [...new Set([...seen.ids, ...ids])].slice(-KEEP) };
  storage.set(key(shopId), JSON.stringify(next));
  return next;
}

/** A booking a client made that the shop's rules confirmed at once. */
export function isInstantConfirmed(b: Candidate): boolean {
  if (b.status !== 'confirmed' || b.source === 'shop' || !b.confirmed_at) return false;
  return Math.abs(Date.parse(b.confirmed_at) - Date.parse(b.created_at)) <= INSTANT_MS;
}

/** The bookings confirmed on the spot that the shop has not seen yet. */
export function newInstantIds(bookings: readonly Candidate[], seen: SeenBookings): string[] {
  return bookings
    .filter((b) => isInstantConfirmed(b) && Date.parse(b.created_at) >= seen.since && !seen.ids.includes(b.id))
    .map((b) => b.id);
}
