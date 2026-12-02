import { Capacitor } from '@capacitor/core';
import type { Database, Json } from './database.types';
import type { QuoteLineInput } from '../lib/quoteDraft';
import { NO_OFFERS, type NamedServiceRef, type ShopOffers } from '../lib/offers';
import { reportSessionLost } from './sessionEvents';
import { addBreadcrumb, captureError } from '../lib/monitoring';
import { authStorage, rememberMe } from '../lib/remember';
import { supabase } from './supabase';
import { formatDate, formatKm, formatMoney } from '../i18n/format';
import { ro, type MessageKey } from '../i18n/ro';
import { plural, translate, type Lang } from '../i18n/translate';

/**
 * Typed calls to the database functions (ARCHITECTURE §3). Every state change goes through one of
 * these; the browser never writes bookings, quotes, reviews or messages directly.
 *
 * Mutating calls take the `requestId` that ActionButton hands to `onAction`: a retry with the
 * same id returns the first result instead of acting twice (CLAUDE.md §6.7).
 *
 * Failures are thrown as `RpcError` with a stable `code`; `rpcErrorMessage()` turns it into
 * translated text. A raw database error is never shown to a user.
 */

type Tables = Database['public']['Tables'];
export type Booking = Tables['bookings']['Row'];
export type Message = Tables['messages']['Row'];
export type Review = Tables['reviews']['Row'];

// ------------------------------------------------------------------------------------ errors

/** Every code the database functions raise. `tests/unit/rpc.test.ts` checks this list against the migrations. */
export const RPC_ERROR_CODES = [
  'account_exists',
  'account_has_active_bookings',
  'account_suspended',
  'already_disputed',
  'already_reported',
  'area_live',
  'area_not_found',
  'assignee_invalid',
  'audience_invalid',
  'booking_not_found',
  'cancel_deadline_passed',
  'cannot_move',
  'car_already_booked',
  'car_booked_that_day',
  'car_booked_that_time',
  'car_invalid',
  'car_not_found',
  'car_oil_date_invalid',
  'car_plate_invalid',
  'car_plate_required',
  'car_required',
  'car_vin_invalid',
  'car_year_invalid',
  'category_disabled',
  'category_not_found',
  'client_name_required',
  'cost_invalid',
  'day_full',
  'days_invalid',
  'decision_invalid',
  'dispute_not_found',
  'dispute_window_closed',
  'email_invalid',
  'email_not_verified',
  'est_hours_invalid',
  'field_invalid',
  'file_invalid',
  'file_not_found',
  'hours_close_before_open',
  'hours_invalid',
  'import_empty',
  'import_not_found',
  'import_row_invalid',
  'import_too_large',
  'intake_confirmed',
  'intake_invalid',
  'intake_not_found',
  'invalid_role',
  'invalid_slot',
  'invite_invalid',
  'invite_mismatch',
  'invite_not_found',
  'invite_used',
  'key_taken',
  'kind_invalid',
  'limit_active_shop',
  'limit_active_total',
  'limit_daily',
  'limit_imports',
  'limit_messages',
  'limit_phone_codes',
  'limit_quote_versions',
  'limit_searches',
  'limit_staff',
  'limit_invites',
  'limit_suggestions',
  'limit_support_messages',
  'limit_support_uploads',
  'message_empty',
  'message_too_long',
  'mfa_required',
  'mode_invalid',
  'name_required',
  'name_too_long',
  'no_booking_together',
  'no_jobs',
  'no_show_ack_required',
  'no_recipients',
  'no_vat_id',
  'not_allowed',
  'not_found',
  'not_ready',
  'not_signed_in',
  'no_credit',
  'note_too_long',
  'nothing_to_pay',
  'notice_not_found',
  'odometer_invalid',
  'odometer_jump',
  'odometer_lower',
  'odometer_required',
  'odometer_same',
  'page_not_found', // raised only by the withdrawn public pages (T43); kept because the migration stays
  'past_slot',
  'phone_already_verified',
  'phone_invalid',
  'phone_missing',
  'phone_not_verified',
  'phone_verification_required',
  'push_endpoint_invalid',
  'push_subscription_invalid',
  'query_too_long',
  'query_too_short',
  'quote_changed',
  'quote_expired',
  'quote_item_invalid',
  'quote_items_required',
  'quote_number_invalid',
  'quote_number_used',
  'quote_too_many_items',
  'quote_total_zero',
  'quote_variant_both',
  'rating_invalid',
  'reason_required',
  'reason_too_long',
  'reply_too_long',
  'report_reason_invalid',
  'report_void',
  'request_assigned',
  'request_closed',
  'request_escalated',
  'request_id_required',
  'request_id_reused',
  'request_invalid',
  'request_not_found',
  'review_exists',
  'review_not_found',
  'review_too_long',
  'review_window_closed',
  'service_not_found',
  'service_unavailable',
  'shop_closed',
  'shop_details_required',
  'shop_has_active_bookings',
  'shop_not_found',
  'shop_unavailable',
  'slot_full',
  'staff_exists',
  'status_invalid',
  'subscription_in_stripe',
  'suggestion_empty',
  'suggestion_not_found',
  'suggestion_too_long',
  'support_account_has_data',
  'support_account_inactive',
  'support_email_unverified',
  'support_not_client',
  'terms_required',
  'thread_not_found',
  'too_early',
  'too_far',
  'too_many_files',
  'too_many_photos',
  'too_many_services',
  'too_soon',
  'work_too_long',
  'waitlist_limit',
  'warranty_invalid',
  'wrong_status',
  'fleet_disabled',
  'company_clients_only',
  'company_not_found',
  'company_name_invalid',
  'company_vat_invalid',
  'company_vat_taken',
  'company_regcom_invalid',
  'company_address_invalid',
  'limit_companies',
  'company_rules_invalid',
  'company_role_invalid',
  'member_exists',
  'limit_members',
  'invite_other_email',
  'member_not_found',
  'last_admin',
  'company_last_admin',
  'transfer_invalid',
  'vehicle_invalid',
  'limit_vehicles',
  'vehicle_not_found',
  'vehicle_plate_exists',
  'vehicle_archived',
  'fleet_read_only',
  'fleet_vehicle_limit',
  'fleet_member_limit',
  'plan_feature_missing',
  'plan_not_found',
  'fleet_use_company_approval',
  'fleet_over_limit',
  'fleet_limit_active_shop',
  'fleet_limit_active_total',
  'fleet_limit_daily',
  'company_rights_invalid',
  'car_duplicate',
  'vehicle_vin_exists',
  'car_merge_invalid',
  'expense_invalid',
  'expense_not_found',
  'expense_possible_duplicate',
  'issue_invalid',
  'issue_not_found',
  'photo_expired',
  'odometer_higher_than_later',
  'reading_invalid',
  'reading_not_found',
  'booking_started',
  'changes_already_requested',
  'maintenance_invalid',
  'maintenance_not_found',
  'fleet_event_not_found',
  // A3c2a — legal hold
  'legal_hold',
  'hold_exists',
  'hold_not_found',
  'hold_released',
  'secret_in_text',
  'account_not_found',
  // A3c2b1 — retention
  'preview_changed',
  'job_disabled',
  'text_review_not_found',
  'text_review_done',
  'text_review_expired',
  'text_review_needs_edit',
  'text_identifies',
  // A3c2b2
  'job_locked',
  // A4 — Help Center
  'article_not_found',
  'article_published',
  'category_not_empty',
  'slug_taken',
  // A5 — Internal procedures
  'procedure_not_found',
  'version_locked',
  'version_open',
  'ack_not_required',
  // A6 — security and control of the team
  'cannot_target_self',
  'last_platform_admin',
  'limit_documents',
  'limit_exports',
  'limit_fleet_storage',
  'limit_fleet_uploads',
  'sessions_not_ended',
] as const;

export type RpcErrorCode = (typeof RPC_ERROR_CODES)[number] | 'network' | 'unknown';

/** Parameters some codes carry, e.g. `odometer_lower` → `{ previous: 105400 }`. */
export type RpcErrorParams = Record<string, string | number | boolean | null>;

export class RpcError extends Error {
  readonly code: RpcErrorCode;
  readonly params: RpcErrorParams;

  constructor(code: RpcErrorCode, params: RpcErrorParams = {}) {
    super(code);
    this.name = 'RpcError';
    this.code = code;
    this.params = params;
  }
}

/**
 * Codes after which the booking screens reload the day list and send the client back to picking a
 * day or time (the calendar they looked at is out of date).
 */
export const RELOAD_AVAILABILITY_CODES: ReadonlySet<RpcErrorCode> = new Set([
  'past_slot',
  'phone_already_verified',
  'phone_missing',
  'day_full',
  'slot_full',
  'too_soon',
  'too_far',
  'shop_closed',
  'invalid_slot',
]);

const knownCodes: ReadonlySet<string> = new Set(RPC_ERROR_CODES);

function parseParams(details: unknown): RpcErrorParams {
  if (typeof details !== 'string' || details === '') return {};
  try {
    const parsed: unknown = JSON.parse(details);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as RpcErrorParams) : {};
  } catch {
    return {};
  }
}

/** Turns whatever supabase-js or fetch threw into an RpcError. */
export function toRpcError(error: unknown): RpcError {
  if (error instanceof RpcError) return error;
  if (error && typeof error === 'object') {
    const e = error as { message?: unknown; details?: unknown; name?: unknown; code?: unknown };
    if (typeof e.message === 'string' && knownCodes.has(e.message)) {
      return new RpcError(e.message as RpcErrorCode, parseParams(e.details));
    }
    // PostgREST refusing the access token (expired or revoked session).
    if (e.code === 'PGRST301' || e.code === 'PGRST303' || (typeof e.message === 'string' && /JWT expired/i.test(e.message))) {
      return new RpcError('not_signed_in');
    }
    // fetch failures: "TypeError: Failed to fetch" (Chrome), "Load failed" (Safari), "NetworkError…" (Firefox).
    if (e.name === 'TypeError' || (typeof e.message === 'string' && /fetch|network|load failed/i.test(e.message))) {
      return new RpcError('network');
    }
  }
  return new RpcError('unknown');
}

function num(value: unknown): number | null {
  const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isFinite(n) ? n : null;
}

/**
 * Why an Edge Function refused a file from its bytes (support files A3b, fleet files A6): not a
 * database code, translated by rpcErrorMessage like one.
 */
export const FILE_ERRORS = ['file_type', 'file_corrupt', 'file_pdf_active', 'file_pdf_encrypted', 'file_too_large'] as const;
export type FileErrorCode = (typeof FILE_ERRORS)[number];

export class FileError extends Error {
  constructor(readonly code: FileErrorCode) {
    super(code);
  }
}

/** Translated, user-facing text for any error thrown by the calls below. */
export function rpcErrorMessage(lang: Lang, error: unknown): string {
  if (error instanceof FileError) return translate(lang, `support.files.err.${error.code}` as MessageKey);
  const { code, params } = toRpcError(error);
  const p = params;
  switch (code) {
    case 'network':
      return translate(lang, 'action.error');
    case 'unknown':
    case 'request_id_required':
    case 'request_id_reused':
      return translate(lang, 'rpcError.unknown');
    case 'odometer_lower':
      return translate(lang, 'rpcError.odometer_lower', { previous: formatKm(lang, num(p.previous) ?? 0) });
    case 'odometer_jump':
      return translate(lang, 'rpcError.odometer_jump', { diff: formatKm(lang, num(p.diff) ?? 0) });
    case 'odometer_same':
      return translate(lang, 'rpcError.odometer_same', { previous: formatKm(lang, num(p.previous) ?? 0) });
    case 'too_soon':
    case 'cancel_deadline_passed':
      return translate(lang, `rpcError.${code}`, { hours: plural(lang, 'unit.hours', num(p.hours) ?? 0) });
    // T60: one active booking per car at a shop; not the same day and time at another shop.
    case 'car_already_booked':
      return translate(lang, 'rpcError.car_already_booked', {
        ref: typeof p.ref === 'string' ? p.ref : '',
        when: typeof p.date === 'string' ? `${formatDate(lang, p.date)}, ${typeof p.slot === 'string' ? p.slot : ''}` : '',
      });
    case 'car_booked_that_day':
      return translate(lang, 'rpcError.car_booked_that_day', { date: typeof p.date === 'string' ? formatDate(lang, p.date) : '' });
    // SH_to_fix (26 Nov 2026): another shop the same day is fine, only not at the same time.
    case 'car_booked_that_time':
      return translate(lang, 'rpcError.car_booked_that_time', {
        date: typeof p.date === 'string' ? formatDate(lang, p.date) : '',
        slot: typeof p.slot === 'string' ? p.slot : '',
      });
    case 'too_far':
    case 'review_window_closed':
      return translate(lang, `rpcError.${code}`, { days: plural(lang, 'unit.days', num(p.days) ?? 0) });
    case 'hours_close_before_open':
      return translate(lang, 'rpcError.hours_close_before_open', {
        day: translate(lang, `weekday.${num(p.weekday) ?? 1}` as MessageKey),
      });
    case 'field_invalid': {
      // The admin's shop form (T16a): the field's own label when there is one.
      const key = `admin.field.${typeof p.field === 'string' ? p.field : ''}`;
      return key in ro
        ? translate(lang, 'rpcError.field_invalid_named', { field: translate(lang, key as MessageKey) })
        : translate(lang, 'rpcError.field_invalid');
    }
    case 'vehicle_invalid': {
      // T63c: the field the database refused, by its label on the vehicle form.
      const labels: Record<string, MessageKey> = {
        make: 'fleet.col.make',
        model: 'fleet.col.model',
        year: 'fleet.col.year',
        plate: 'fleet.col.plate',
        vin: 'fleet.col.vin',
        department: 'fleet.col.department',
        vehicle_type: 'fleet.col.type',
        expiry: 'fleet.vtab.documents',
      };
      const label = typeof p.field === 'string' ? labels[p.field] : undefined;
      return label
        ? translate(lang, 'rpcError.vehicle_invalid_field', { field: translate(lang, label) })
        : translate(lang, 'rpcError.vehicle_invalid');
    }
    case 'fleet_over_limit':
      return translate(lang, 'rpcError.fleet_over_limit', { limit: formatMoney(lang, num(p.limit) ?? 0) });
    case 'quote_item_invalid':
      return num(p.position) === null
        ? translate(lang, 'rpcError.quote_item_invalid')
        : translate(lang, 'rpcError.quote_item_invalid_at', { position: num(p.position) ?? 0 });
    default: {
      const values: Record<string, string | number> = {};
      for (const [k, v] of Object.entries(p)) if (typeof v === 'string' || typeof v === 'number') values[k] = v;
      return translate(lang, `rpcError.${code}` as MessageKey, values);
    }
  }
}

/**
 * Whether "Încearcă din nou" can help: only when the answer never arrived or the failure was not a
 * business rule (a full day or a limit stays the same on a second try).
 */
export function canRetryRpc(error: unknown): boolean {
  const code = toRpcError(error).code;
  return code === 'network' || code === 'unknown';
}

// ------------------------------------------------------------------------------------ plumbing

type Fns = Database['public']['Functions'];

/**
 * Converts a failure and, when it means the session is gone, tells SessionProvider. An answer
 * that is neither a business rule nor a lost connection is a bug somewhere: it goes to Sentry
 * (T19), with `where` (the database function) when known.
 */
export function failure(error: unknown, where?: string): RpcError {
  const rpcError = toRpcError(error);
  if (rpcError.code !== 'network') addBreadcrumb('rpc', `${where ?? 'query'}: ${rpcError.code === 'unknown' ? describeCode(error) : rpcError.code}`, 'warning');
  if (rpcError.code === 'not_signed_in') reportSessionLost();
  if (rpcError.code === 'unknown' && !isAbort(error)) {
    captureError(error, {
      tags: where ? { rpc: where } : {},
      fingerprint: where ? ['rpc', where, describeCode(error)] : undefined,
      // "permission denied" usually means the request went without the user's session.
      extra: describeCode(error) === '42501' ? { stored_session: storedSessionState() } : undefined,
    });
  }
  return rpcError;
}

/** Whether this device still holds the session (no token is read out, only its state). */
function storedSessionState(): string {
  if (Capacitor.isNativePlatform() && rememberMe()) return 'kept in the phone storage';
  try {
    const key = Object.keys(localStorage).concat(Object.keys(sessionStorage)).find((k) => /^sb-.+-auth-token$/.test(k));
    const raw = key ? authStorage.getItem(key) : null;
    if (!raw) return key ? `none (key ${rememberMe() ? 'local' : 'session'} store empty)` : 'none';
    const parsed = JSON.parse(raw) as { expires_at?: number; access_token?: string; refresh_token?: string };
    if (!parsed.access_token || !parsed.refresh_token) return 'incomplete';
    const left = (parsed.expires_at ?? 0) - Date.now() / 1000;
    return `stored, expires in ${Math.round(left)} s`;
  } catch (e) {
    return `unreadable: ${e instanceof Error ? e.name : 'error'}`;
  }
}

/** A request the app itself stopped (a screen closed): not an error. */
function isAbort(error: unknown): boolean {
  const e = error as { name?: unknown; message?: unknown } | null;
  return !!e && (e.name === 'AbortError' || (typeof e.message === 'string' && /abort/i.test(e.message)));
}

function describeCode(error: unknown): string {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === 'string' ? code : 'unknown';
}

export async function call<F extends keyof Fns>(fn: F, args: Fns[F]['Args']): Promise<Fns[F]['Returns']> {
  if (!supabase) throw new RpcError('network');
  let result;
  try {
    result = await supabase.rpc(fn, args as never);
  } catch (e) {
    throw failure(e, fn);
  }
  if (result.error) throw failure(result.error, fn);
  return result.data as Fns[F]['Returns'];
}

// ------------------------------------------------------------------------------------ availability and search

export type AvailabilityDayReason = 'closed' | 'closure' | 'too_far' | 'full' | 'no_slots';
export type AvailabilitySlotReason = 'past' | 'too_soon' | 'full' | 'too_far';

export interface AvailabilityDay {
  date: string; // YYYY-MM-DD, Europe/Bucharest
  bookable: boolean;
  places_left: number;
  reason: AvailabilityDayReason | null;
}

export interface AvailabilitySlot {
  time: string; // HH:MM, Europe/Bucharest
  taken: number;
  capacity: number;
  available: boolean;
  reason: AvailabilitySlotReason | null;
}

export interface Availability {
  days: AvailabilityDay[];
  slots: AvailabilitySlot[];
}

/**
 * Days from `from` (default today) with places left; with `slotsFor`, that day's slots too. A shop
 * moving one of its bookings passes `excludeBooking`, so the place it holds now counts as free.
 */
export async function getAvailability(
  shopId: string,
  options: { from?: string; days?: number; slotsFor?: string; excludeBooking?: string } = {},
): Promise<Availability> {
  const data = await call('get_availability', {
    p_shop_id: shopId,
    p_from: options.from,
    p_days: options.days,
    p_slots_for: options.slotsFor,
    p_exclude_booking: options.excludeBooking,
  });
  return data as unknown as Availability;
}

export type SearchSort = 'rating' | 'distance';

export interface ShopSearchResult {
  shop_id: string;
  name: string;
  city: string;
  street: string | null;
  logo_url: string | null;
  latitude: number | null;
  longitude: number | null;
  review_count: number;
  average: number | null;
  weighted_score: number;
  service_count: number;
  /** Set when the shop matched by a service or the category filter ("Oferă: …"). */
  matched_service_id: string | null;
  matched_service_ro: string | null;
  matched_service_en: string | null;
  distance_km: number | null;
  is_favorite: boolean;
  /** The shop's discount on labor for the caller's first booking there (T23); null without one. */
  offer: number | null;
  /** Every offer at the shop (new-client details, quiet days); never part of the order. */
  offers: ShopOffers;
  /** The shop confirms free places at once (T28a). */
  auto_confirm: boolean;
  /** The first free place: on the day asked, else within the next 14 days; null when none. */
  free: FreePlace | null;
  /** Facilities the shop ticked (T28b). */
  amenities: string[];
  /** How quickly the shop usually answers (T28b): within an hour, within a few hours, or unknown. */
  response: ResponseBadge;
  /** Partener fondator: signed up at the launch price (never part of the order). */
  founder: boolean;
}

export type ResponseBadge = 'hour' | 'hours' | null;

/** A free place: `YYYY-MM-DD` and `HH:MM`, Europe/Bucharest. */
export interface FreePlace {
  date: string;
  slot: string;
}

export interface SearchExtras {
  auto_confirm: boolean;
  free: FreePlace | null;
  amenities: string[];
  response: ResponseBadge;
}

/** Public shops in rating order (ARCHITECTURE §8). The location is sent for this query only, never stored. */
export async function searchShops(params: {
  q?: string;
  category?: string;
  city?: string;
  lat?: number;
  lng?: number;
  sort?: SearchSort;
  /** Only shops with a free place on this day (`YYYY-MM-DD`); the order stays the rating. */
  day?: string;
} = {}): Promise<ShopSearchResult[]> {
  const data = await call('search_shops', {
    p_q: params.q,
    p_category: params.category,
    p_city: params.city,
    p_lat: params.lat,
    p_lng: params.lng,
    p_sort: params.sort,
  });
  const shops = data as unknown as Omit<ShopSearchResult, 'offer' | 'offers' | 'auto_confirm' | 'free' | 'amenities' | 'response' | 'founder'>[];
  const ids = shops.map((s) => s.shop_id);
  // The offers and the free places come separately and never change the order. Without them the
  // list still shows — unless a day was asked: then a shop shows only with a free place that day.
  const [offers, extras, founders] = await Promise.all([
    fetchShopOffers(ids).catch(() => new Map<string, ShopOffers>()),
    params.day ? fetchSearchExtras(ids, params.day) : fetchSearchExtras(ids).catch(() => new Map<string, SearchExtras>()),
    fetchFounders(ids).catch(() => new Set<string>()),
  ]);
  const all = shops.map((s) => ({
    ...s,
    offer: offers.get(s.shop_id)?.newClient?.percent ?? null,
    offers: offers.get(s.shop_id) ?? NO_OFFERS,
    auto_confirm: extras.get(s.shop_id)?.auto_confirm ?? false,
    free: extras.get(s.shop_id)?.free ?? null,
    amenities: extras.get(s.shop_id)?.amenities ?? [],
    response: extras.get(s.shop_id)?.response ?? null,
    founder: founders.has(s.shop_id),
  }));
  return params.day ? all.filter((s) => s.free !== null) : all;
}

/** The founding partners among these shops (shops.founder, readable with the shop). */
export async function fetchFounders(shopIds: string[]): Promise<Set<string>> {
  if (shopIds.length === 0 || !supabase) return new Set();
  const { data, error } = await supabase.from('shops').select('id').in('id', shopIds.slice(0, 200)).eq('founder', true);
  if (error) throw failure(error);
  return new Set(data.map((r) => r.id));
}

/** Whether each shop confirms at once and its first free place (T28a), shop id → extras. */
export async function fetchSearchExtras(shopIds: string[], day?: string): Promise<Map<string, SearchExtras>> {
  if (shopIds.length === 0) return new Map();
  const rows = await call('search_card_extras', { p_shop_ids: shopIds.slice(0, 100), ...(day ? { p_day: day } : {}) });
  return new Map(
    (rows ?? []).map((r) => [
      r.shop_id,
      {
        auto_confirm: r.auto_confirm,
        free: r.free_date && r.free_slot ? { date: r.free_date, slot: r.free_slot } : null,
        amenities: r.amenities ?? [],
        response: r.response === 'hour' || r.response === 'hours' ? r.response : null,
      },
    ]),
  );
}

/**
 * The offers at these shops (Eduard, 8 Oct): the new-client offer the caller would get now (with its
 * last day and services) and the quiet-day offer; shop id → offers, only shops that have one.
 */
export async function fetchShopOffers(shopIds: string[]): Promise<Map<string, ShopOffers>> {
  if (shopIds.length === 0) return new Map();
  const rows = (await call('shop_offers', { p_shop_ids: shopIds.slice(0, 100) })) as unknown as {
    shop_id: string;
    new_client: { percent: number; until: string | null; services: NamedServiceRef[] | null } | null;
    quiet_day: { percent: number; days: number[] } | null;
  }[];
  return new Map(
    (rows ?? []).map((r) => [
      r.shop_id,
      {
        newClient: r.new_client ? { percent: Number(r.new_client.percent), until: r.new_client.until, services: r.new_client.services } : null,
        quietDay: r.quiet_day ? { percent: Number(r.quiet_day.percent), days: r.quiet_day.days.map(Number) } : null,
      },
    ]),
  );
}

// ------------------------------------------------------------------------------------ bookings

/** A car typed in the booking form instead of picked from the garage. */
export interface CarInput {
  make: string;
  model: string;
  year?: number | null;
  plate?: string | null;
  vin?: string | null;
}

export interface CreateBookingInput {
  shopId: string;
  serviceId: string;
  /** The other services of the same booking (T21), in the order they were ticked. */
  extraServiceIds?: string[];
  date: string; // YYYY-MM-DD
  slot: string; // HH:MM
  /** A garage car, a typed car, or one of a company's vehicles (T63d). */
  car: { carId: string } | { car: CarInput; saveCar: boolean } | { companyVehicleId: string };
  note?: string;
}

export function createBooking(input: CreateBookingInput, requestId: string): Promise<Booking> {
  const car = input.car;
  return call('create_booking', {
    p_shop_id: input.shopId,
    p_service_id: input.serviceId,
    p_date: input.date,
    p_slot: input.slot,
    p_request_id: requestId,
    ...('carId' in car
      ? { p_car_id: car.carId }
      : 'companyVehicleId' in car
        ? { p_company_vehicle_id: car.companyVehicleId }
        : { p_car: car.car as unknown as Json, p_save_car: car.saveCar }),
    p_note: input.note,
    p_extra_service_ids: input.extraServiceIds ?? [],
  });
}

export function confirmBooking(bookingId: string, requestId: string): Promise<Booking> {
  return call('confirm_booking', { p_booking_id: bookingId, p_request_id: requestId });
}

export function declineBooking(bookingId: string, reason: string | undefined, requestId: string): Promise<Booking> {
  return call('decline_booking', { p_booking_id: bookingId, p_reason: reason, p_request_id: requestId });
}

export function rescheduleBooking(bookingId: string, date: string, slot: string, requestId: string): Promise<Booking> {
  return call('reschedule_booking', { p_booking_id: bookingId, p_date: date, p_slot: slot, p_request_id: requestId });
}

/** Client cancels (pending: always; confirmed: before the shop's deadline). */
export function cancelBooking(bookingId: string, requestId: string): Promise<Booking> {
  return call('cancel_booking', { p_booking_id: bookingId, p_request_id: requestId });
}

/** Shop cancels a confirmed booking; the reason is required and sent to the client. */
export function shopCancelBooking(bookingId: string, reason: string, requestId: string): Promise<Booking> {
  return call('shop_cancel_booking', { p_booking_id: bookingId, p_reason: reason, p_request_id: requestId });
}

export function markNoShow(bookingId: string, requestId: string): Promise<Booking> {
  return call('mark_no_show', { p_booking_id: bookingId, p_request_id: requestId });
}

export function startInspection(bookingId: string, requestId: string): Promise<Booking> {
  return call('start_inspection', { p_booking_id: bookingId, p_request_id: requestId });
}

export function adminForceCancel(bookingId: string, reason: string, requestId: string): Promise<Booking> {
  return call('admin_force_cancel', { p_booking_id: bookingId, p_reason: reason, p_request_id: requestId });
}

// ------------------------------------------------------------------------------------ quotes and work

export type { QuoteLineInput };

/** Sends the first quote; `estHours` is the estimated time (T50), optional. */
export function sendQuote(
  bookingId: string,
  items: QuoteLineInput[],
  note: string | undefined,
  estHours: number | undefined,
  requestId: string,
): Promise<Booking> {
  return call('send_quote', {
    p_booking_id: bookingId,
    p_items: items as unknown as Json,
    p_note: note,
    p_est_hours: estHours,
    p_request_id: requestId,
  });
}

/** "Edit quote": the waiting version is superseded by a new one; the expiry clock restarts. */
export function replaceQuote(
  bookingId: string,
  items: QuoteLineInput[],
  note: string | undefined,
  estHours: number | undefined,
  requestId: string,
): Promise<Booking> {
  return call('replace_quote', {
    p_booking_id: bookingId,
    p_items: items as unknown as Json,
    p_note: note,
    p_est_hours: estHours,
    p_request_id: requestId,
  });
}

export function withdrawQuote(bookingId: string, requestId: string): Promise<Booking> {
  return call('withdraw_quote', { p_booking_id: bookingId, p_request_id: requestId });
}

/**
 * The client's answer to the quote version `quoteId`. All lines → accepted; some → partially
 * accepted; none → refused (the inspection fee becomes the cost).
 */
export function decideQuote(bookingId: string, quoteId: string, approvedItemIds: string[], requestId: string): Promise<Booking> {
  return call('decide_quote', {
    p_booking_id: bookingId,
    p_quote_id: quoteId,
    p_approved_item_ids: approvedItemIds,
    p_request_id: requestId,
  });
}

export function startWork(bookingId: string, requestId: string): Promise<Booking> {
  return call('start_work', { p_booking_id: bookingId, p_request_id: requestId });
}

export interface CompleteJobInput {
  bookingId: string;
  odometer: number;
  /** Defaults to the approved quote lines. */
  work?: string;
  /** Defaults to the approved total. */
  cost?: number;
  /** Set after the user confirmed an `odometer_jump` or an `odometer_same`. */
  confirmJump?: boolean;
  /** Months of warranty on the work (1–60), none when left out. */
  warrantyMonths?: number;
  /** Who did the work and who checked it (T50), printed on the final quote. */
  workBy?: string;
  checkedBy?: string;
}

export function completeJob(input: CompleteJobInput, requestId: string): Promise<Booking> {
  return call('complete_job', {
    p_booking_id: input.bookingId,
    p_odometer: input.odometer,
    p_work: input.work,
    p_cost: input.cost,
    p_confirm_jump: input.confirmJump ?? false,
    p_warranty_months: input.warrantyMonths,
    p_work_by: input.workBy,
    p_checked_by: input.checkedBy,
    p_request_id: requestId,
  });
}

/** Highest reading among done jobs of this booking's plate (own shop only); null for a first visit. */
export async function lastOdometerForBooking(bookingId: string): Promise<number | null> {
  const data = await call('last_odometer_for_booking', { p_booking_id: bookingId });
  return (data as number | null) ?? null;
}

/** No-shows of a client in the last `days` days (default 90). */
export function clientNoShowCount(clientId: string, days?: number): Promise<number> {
  return call('client_no_show_count', { p_client_id: clientId, p_days: days });
}

// ------------------------------------------------------------------------------------ messages, reviews, favorites

export function sendMessage(threadId: string, body: string, requestId: string): Promise<Message> {
  return call('send_message', { p_thread_id: threadId, p_body: body, p_request_id: requestId });
}

/** Marks the caller's side of the thread as read; returns the marker time. Safe to repeat. */
export function markThreadRead(threadId: string): Promise<string> {
  return call('mark_thread_read', { p_thread_id: threadId });
}

export function submitReview(bookingId: string, rating: number, text: string | undefined, requestId: string): Promise<Review> {
  return call('submit_review', { p_booking_id: bookingId, p_rating: rating, p_text: text, p_request_id: requestId });
}

/** Public reply; an empty text removes it. */
export function replyReview(reviewId: string, reply: string, requestId: string): Promise<Review> {
  return call('reply_review', { p_review_id: reviewId, p_reply: reply, p_request_id: requestId });
}

export type ReportReason = 'fake' | 'abusive' | 'wrong_shop' | 'personal_data';

export function reportReview(reviewId: string, reason: ReportReason, requestId: string): Promise<Review> {
  return call('report_review', { p_review_id: reviewId, p_reason: reason, p_request_id: requestId });
}

/** Adds or removes the shop from the client's favorites; returns the new state. */
export function toggleFavorite(shopId: string, requestId: string): Promise<boolean> {
  return call('toggle_favorite', { p_shop_id: shopId, p_request_id: requestId });
}
