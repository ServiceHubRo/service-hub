import { beforeEach, describe, expect, it } from 'vitest';
import { addSeen, isInstantConfirmed, newInstantIds, readSeen } from '../../src/lib/seenBookings';

const booking = (over: Partial<Parameters<typeof isInstantConfirmed>[0]> = {}) => ({
  id: 'b1',
  status: 'confirmed',
  source: 'app',
  created_at: '2026-12-08T10:00:00.000Z',
  confirmed_at: '2026-12-08T10:00:00.000Z',
  ...over,
});

describe('bookings confirmed on the spot', () => {
  beforeEach(() => window.localStorage.clear());

  it('are the confirmed ones a client made that were confirmed with the request', () => {
    expect(isInstantConfirmed(booking())).toBe(true);
    // answered later by the shop: it knows about it already
    expect(isInstantConfirmed(booking({ confirmed_at: '2026-12-08T10:30:00.000Z' }))).toBe(false);
    expect(isInstantConfirmed(booking({ status: 'pending', confirmed_at: null }))).toBe(false);
    expect(isInstantConfirmed(booking({ source: 'shop' }))).toBe(false);
  });

  it('count as new until they are seen, and only when made after the first use on this device', () => {
    const since = Date.parse('2026-12-08T09:00:00.000Z');
    const seen = readSeen('shop-1', since);
    const old = booking({ id: 'old', created_at: '2026-12-07T10:00:00.000Z', confirmed_at: '2026-12-07T10:00:00.000Z' });
    expect(newInstantIds([old, booking()], seen)).toEqual(['b1']);
    const after = addSeen('shop-1', seen, ['b1']);
    expect(newInstantIds([old, booking()], after)).toEqual([]);
    // kept for the next visit
    expect(readSeen('shop-1').ids).toEqual(['b1']);
  });

  it('are kept apart per shop', () => {
    readSeen('shop-1', 1);
    addSeen('shop-1', readSeen('shop-1'), ['b1']);
    expect(readSeen('shop-2', 2).ids).toEqual([]);
  });
});
