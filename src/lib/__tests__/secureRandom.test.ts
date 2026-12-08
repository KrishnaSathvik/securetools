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
