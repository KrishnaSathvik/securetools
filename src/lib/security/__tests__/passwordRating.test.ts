import { describe, expect, it } from 'vitest';
import { crackTime, FAST_GUESSES, ratePassword, strengthFor } from '../passwordRating';

describe('ratePassword', () => {
  it('rates well-known passwords and their variants as very weak', () => {
    for (const pw of ['password123', 'P@ssw0rd!', 'qwerty', 'letmein1']) {
      const report = ratePassword(pw);
      expect(report.strength, pw).toBe('Very weak');
      expect(report.findings[0], pw).toContain('most used passwords');
    }
  });
  it('is not fooled by length, capitals and symbols around words', () => {
    expect(['Very weak', 'Weak']).toContain(ratePassword('Sunshine2024!').strength);
    expect(ratePassword('Sunshine2024!').findings.join()).toContain('year');
  });
  it('rates random passwords as strong, with nothing to report', () => {
    const report = ratePassword(['xK#9vQ!mZ2', '$pR7&wL4@n'].join(''));
    expect(report.strength).toBe('Strong');
    expect(report.findings).toEqual([]);
  });
  it('does not ask for capitals in a six-word passphrase', () => {
    const report = ratePassword('adult able airport ankle accuse all');
    expect(report.strength).toBe('Strong');
    expect(report.findings).toHaveLength(1);
    expect(report.findings[0]).toContain('6 words');
  });
});

describe('scale', () => {
  it('covers every step', () => {
    expect([10, 30, 50, 65, 90].map(strengthFor)).toEqual(['Very weak', 'Weak', 'Fair', 'Good', 'Strong']);
  });
  it('writes times people can read', () => {
    expect(crackTime(20, FAST_GUESSES)).toBe('under a second');
    expect(crackTime(38, 1)).toMatch(/thousand years$/);
    expect(crackTime(1, 1)).toBe('1 second');
    expect(crackTime(200, FAST_GUESSES)).toBe('over a trillion years');
  });
});

describe('words run together', () => {
  it('are rated as words, the same way the generator counts them', () => {
    const { bits } = ratePassword('tulipCopperZebra42!').estimate;
    expect(bits).toBeGreaterThan(40);
    expect(bits).toBeLessThan(65);
  });
});
