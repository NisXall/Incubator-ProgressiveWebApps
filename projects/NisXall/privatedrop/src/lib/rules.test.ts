import { describe, expect, it } from 'vitest';
import { detect, luhn } from './rules';

const found = (s: string) => detect(s).map((m) => [m.kind, m.value]);

describe('rules', () => {
  it('checks the card checksum', () => {
    expect(luhn('4111111111111111')).toBe(true);
    expect(luhn('4111111111111112')).toBe(false);
  });
  it('finds each kind in reading order', () => {
    expect(found('a.b@example.test, +977 980-0000000, 4111 1111 1111 1111.')).toEqual([
      ['email', 'a.b@example.test'],
      ['phone', '+977 980-0000000'],
      ['card', '4111 1111 1111 1111'],
    ]);
  });
  it('ignores dates, short numbers and over-long numbers', () => {
    expect(found('2004-03-12, room 12345, 12345678901234567890')).toEqual([]);
  });
});
