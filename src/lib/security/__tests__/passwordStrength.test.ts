import { describe, it, expect } from 'vitest';
import { estimateEntropy } from '../passwordStrength';

describe('estimateEntropy', () => {
  it('flags well-known passwords and keeps their entropy tiny', () => {
    for (const pw of ['password123', 'Password1!', 'qwerty123', 'p@ssw0rd', 'Passw0rd!', 'iloveyou2', 'letmein']) {
      const e = estimateEntropy(pw);
      expect(e.isCommonPassword, pw).toBe(true);
      expect(e.bits, pw).toBeLessThanOrEqual(12);
    }
  });

  it('discounts dictionary word + year + symbol far below naive charset entropy', () => {
    const e = estimateEntropy('Sunshine2024!');
    expect(e.hasDictionaryWord).toBe(true);
    expect(e.hasYear).toBe(true);
    expect(e.charsetBits).toBeGreaterThan(80);
    expect(e.bits).toBeLessThan(40);
  });

  it('leaves random-looking passwords close to charset entropy', () => {
    const e = estimateEntropy('Tr7!kLm9');
    expect(e.hasDictionaryWord).toBe(false);
    expect(e.bits).toBeGreaterThan(35);

    const long = estimateEntropy(['xK#9vQ!mZ2', '$pR7&wL4@n'].join(''));
    expect(long.bits).toBeGreaterThan(100);
  });

  it('never exceeds the naive charset entropy', () => {
    for (const pw of ['a', 'aaaaaaa', 'abcdef', 'Zebra#91', 'correcthorsebatterystaple']) {
      const e = estimateEntropy(pw);
      expect(e.bits).toBeLessThanOrEqual(e.charsetBits + 1e-9);
    }
  });
});

describe('passphrases', () => {
  it('rates a 6-word passphrase at words x log2(7776), not character entropy', () => {
    const e = estimateEntropy('adult able airport ankle accuse all');
    expect(e.isPassphrase).toBe(true);
    expect(e.wordCount).toBe(6);
    expect(e.bits).toBeGreaterThan(75);
    expect(e.bits).toBeLessThan(82);
    expect(e.charsetBits).toBeGreaterThan(200);
  });

  it('rates short passphrases as modest', () => {
    expect(estimateEntropy('correct horse battery staple').bits).toBeLessThan(56);
    expect(estimateEntropy('the cat sat').bits).toBeLessThan(45);
  });
});

describe('famous examples', () => {
  it('knows the two passwords from the comic', () => {
    for (const pw of ['Tr0ub4dor&3', 'correct horse battery staple', 'correcthorsebatterystaple']) {
      expect(estimateEntropy(pw).isCommonPassword).toBe(true);
      expect(estimateEntropy(pw).bits).toBeLessThan(25);
    }
  });
});
