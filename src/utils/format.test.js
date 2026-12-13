import { describe, expect, it } from 'vitest';
import { formatArea, formatCalendarDate, formatPrice, formatPriceShort, istDate, timeAgo } from './format.js';
import { ApiError, toQueryString } from '../services/api.js';

describe('prices', () => {
  it('uses Indian digit grouping', () => {
    expect(formatPrice(8_500_000)).toBe('₹85,00,000');
    expect(formatPrice(null)).toBe('Price on request');
  });

  it('shortens to lakh and crore', () => {
    expect(formatPriceShort(8_500_000)).toBe('₹85 Lakh');
    expect(formatPriceShort(4_250_000)).toBe('₹42.5 Lakh');
    expect(formatPriceShort(32_000_000)).toBe('₹3.2 Cr');
    expect(formatPriceShort(10_000_000)).toBe('₹1 Cr');
    expect(formatPriceShort(50_000)).toBe('₹50,000');
  });
});

describe('other formats', () => {
  it('formats areas', () => {
    expect(formatArea(1450)).toBe('1,450 sq ft');
    expect(formatArea(120000)).toBe('1,20,000 sq ft');
  });

  it('shows calendar dates without time-zone shifts', () => {
    expect(formatCalendarDate('2026-12-20')).toBe('20 Dec 2026');
  });

  it('works out the India date, which can differ from the UTC date', () => {
    const lateEveningUtc = Date.parse('2026-12-12T20:00:00Z'); // 1:30 am on 13 Dec in India
    expect(istDate(0, lateEveningUtc)).toBe('2026-12-13');
    expect(istDate(1, lateEveningUtc)).toBe('2026-12-14');
  });
});

describe('API errors', () => {
  it('maps validation details to the first message per field', () => {
    const err = new ApiError(400, {
      code: 'VALIDATION_ERROR',
      message: 'Some fields are invalid.',
      details: [
        { field: 'password', message: 'At least 8 characters' },
        { field: 'password', message: 'Must contain a number' },
        { field: 'email', message: 'Enter a valid email address' },
      ],
    });
    expect(err.fieldErrors()).toEqual({ password: 'At least 8 characters', email: 'Enter a valid email address' });
  });
});

describe('query strings', () => {
  it('skips empty values', () => {
    expect(toQueryString({ city: 'Chennai', category: '', page: 2, q: undefined })).toBe('?city=Chennai&page=2');
    expect(toQueryString({})).toBe('');
  });
});

describe('timeAgo', () => {
  const now = Date.parse('2026-12-13T12:00:00Z');
  const ago = (ms) => new Date(now - ms).toISOString();
  it('describes recent times by age', () => {
    expect(timeAgo(ago(20_000), now)).toBe('just now');
    expect(timeAgo(ago(5 * 60_000), now)).toBe('5 min ago');
    expect(timeAgo(ago(3 * 3600_000), now)).toBe('3 h ago');
    expect(timeAgo(ago(86_400_000), now)).toBe('1 day ago');
    expect(timeAgo(ago(3 * 86_400_000), now)).toBe('3 days ago');
  });
  it('shows the date after a week', () => {
    expect(timeAgo(ago(10 * 86_400_000), now)).toBe('3 Dec 2026');
  });
});
