import { describe, expect, it } from 'vitest';
import { expiryInfo } from './expiry.js';
import { daysUntil } from './format.js';

const NOW = Date.parse('2026-12-13T06:00:00Z');
const inDays = (d) => new Date(NOW + d * 86_400_000).toISOString();

describe('daysUntil', () => {
  it('rounds up, and stops at 0', () => {
    expect(daysUntil(inDays(5), NOW)).toBe(5);
    expect(daysUntil(inDays(0.2), NOW)).toBe(1); // a few hours left still reads "1 day"
    expect(daysUntil(inDays(-3), NOW)).toBe(0);
    expect(daysUntil(null, NOW)).toBe(null);
  });
});

describe('expiryInfo', () => {
  it('has nothing to say about listings that were never live', () => {
    expect(expiryInfo({ status: 'draft' }, NOW)).toBe(null);
    expect(expiryInfo({ status: 'submitted', expiresAt: inDays(30) }, NOW)).toBe(null); // re-review of an edit
    expect(expiryInfo({ status: 'sold', expiresAt: inDays(30) }, NOW)).toBe(null);
  });

  it('a listing with plenty of time cannot be renewed yet', () => {
    expect(expiryInfo({ status: 'approved', expiresAt: inDays(60) }, NOW)).toEqual({
      expired: false, daysLeft: 60, soon: false, canRenew: false,
    });
  });

  it('in the last 7 days it is due soon and renewable', () => {
    expect(expiryInfo({ status: 'approved', expiresAt: inDays(7) }, NOW)).toMatchObject({ soon: true, canRenew: true });
    expect(expiryInfo({ status: 'approved', expiresAt: inDays(7.5) }, NOW)).toMatchObject({ soon: false, canRenew: false });
    expect(expiryInfo({ status: 'paused', pausedBy: 'owner', expiresAt: inDays(2) }, NOW)).toMatchObject({ canRenew: true });
  });

  it('expired listings are renewable, including before the server job has caught up', () => {
    expect(expiryInfo({ status: 'expired', expiresAt: inDays(-2) }, NOW)).toMatchObject({ expired: true, canRenew: true });
    expect(expiryInfo({ status: 'approved', expiresAt: inDays(-0.01) }, NOW)).toMatchObject({ expired: true, canRenew: true });
  });

  it('never offers renewal on a listing EstateHub paused', () => {
    expect(expiryInfo({ status: 'paused', pausedBy: 'admin', expiresAt: inDays(2) }, NOW)).toMatchObject({ canRenew: false });
  });
});
