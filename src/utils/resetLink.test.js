import { describe, expect, it } from 'vitest';
import { tokenFromHash } from './resetLink.js';

describe('tokenFromHash', () => {
  it('reads the token after #token=', () => {
    expect(tokenFromHash('#token=abc123')).toBe('abc123');
  });

  it('ignores other fragment values', () => {
    expect(tokenFromHash('#foo=1&token=abc')).toBe('abc');
  });

  it('returns an empty string when there is no token', () => {
    expect(tokenFromHash('')).toBe('');
    expect(tokenFromHash('#')).toBe('');
    expect(tokenFromHash(undefined)).toBe('');
  });
});
