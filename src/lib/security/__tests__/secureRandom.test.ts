import { describe, it, expect } from 'vitest';
import { buildPasswordCharset, randomIndex, randomString, SIMILAR_CHARS } from '../secureRandom';

const all = { uppercase: true, lowercase: true, numbers: true, symbols: true, excludeAmbiguous: false };

describe('buildPasswordCharset', () => {
  it('removes every similar-looking character, including capital I', () => {
    const cs = buildPasswordCharset({ ...all, excludeSimilar: true });
    for (const c of SIMILAR_CHARS) expect(cs).not.toContain(c);
    expect(SIMILAR_CHARS).toContain('I');
  });

  it('keeps them when the option is off', () => {
    const cs = buildPasswordCharset({ ...all, excludeSimilar: false });
    for (const c of SIMILAR_CHARS) expect(cs).toContain(c);
  });
});

describe('randomString / randomIndex', () => {
  it('only uses characters from the alphabet', () => {
    const cs = buildPasswordCharset({ ...all, excludeSimilar: true });
    for (let i = 0; i < 500; i++) {
      expect(randomString(16, cs)).not.toMatch(/[iIl1Lo0O]/);
    }
  });

  it('stays in range', () => {
    for (let i = 0; i < 1000; i++) {
      const v = randomIndex(7);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(7);
    }
  });
});

import { generatePassword, randomWords } from '../secureRandom';
import { EFF_LARGE_WORDLIST } from '@/data/effLargeWordlist';

describe('generatePassword (class guarantee)', () => {
  it('always contains upper, lower, digit and symbol when all are selected', () => {
    for (let i = 0; i < 500; i++) {
      const pw = generatePassword(16, { ...all, excludeSimilar: false });
      expect(pw).toHaveLength(16);
      expect(pw).toMatch(/[A-Z]/);
      expect(pw).toMatch(/[a-z]/);
      expect(pw).toMatch(/[0-9]/);
      expect(pw).toMatch(/[^A-Za-z0-9]/);
    }
  });

  it('respects exclusions while still covering each class', () => {
    for (let i = 0; i < 300; i++) {
      const pw = generatePassword(8, { ...all, excludeSimilar: true });
      expect(pw).not.toMatch(/[iIl1Lo0O]/);
      expect(pw).toMatch(/[0-9]/);
    }
  });

  it('only covers selected classes (lowercase + numbers)', () => {
    for (let i = 0; i < 300; i++) {
      const pw = generatePassword(16, { uppercase: false, lowercase: true, numbers: true, symbols: false, excludeSimilar: false, excludeAmbiguous: false });
      expect(pw).toMatch(/^[a-z0-9]+$/);
      expect(pw).toMatch(/[0-9]/);
      expect(pw).toMatch(/[a-z]/);
    }
  });
});

describe('EFF wordlist + randomWords', () => {
  it('has the full 7,776 unique words', () => {
    expect(EFF_LARGE_WORDLIST).toHaveLength(7776);
    expect(new Set(EFF_LARGE_WORDLIST).size).toBe(7776);
    expect(EFF_LARGE_WORDLIST[0]).toBe('abacus');
    expect(EFF_LARGE_WORDLIST[7775]).toBe('zoom');
  });

  it('draws words from across the whole alphabet', () => {
    const firstLetters = new Set(randomWords(2000, EFF_LARGE_WORDLIST).map((w) => w[0]));
    // The EFF list spans a-z; 2000 uniform draws should reach nearly every starting letter
    expect(firstLetters.size).toBeGreaterThanOrEqual(22);
  });
});
