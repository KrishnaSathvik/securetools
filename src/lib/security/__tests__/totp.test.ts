import { describe, expect, it } from 'vitest';
import { buildOtpAuthUri, cleanSecret, generateTotpCode, generateTotpSecret, parseOtpAuthUri, secondsLeft, secretProblem, type TotpAlgorithm } from '../totp';

// Secrets and codes from RFC 6238, appendix B.
const RFC: Record<TotpAlgorithm, string> = {
  sha1: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
  sha256: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZA',
  sha512: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNA',
};

describe('TOTP codes', () => {
  it.each([
    ['sha1', 59, '94287082'],
    ['sha256', 59, '46119246'],
    ['sha512', 59, '90693936'],
    ['sha1', 1111111109, '07081804'],
    ['sha256', 1111111109, '68084774'],
    ['sha512', 1111111109, '25091201'],
    ['sha1', 20000000000, '65353130'],
  ] as const)('matches the standard: %s at %d', (algorithm, time, code) => {
    expect(generateTotpCode(RFC[algorithm], { algorithm, digits: 8, period: 30 }, time * 1000)).toBe(code);
  });

  it('accepts 16-character secrets, spaces and lower case', () => {
    const at = 1_700_000_000_000;
    expect(generateTotpCode('JBSWY3DPEHPK3PXP', undefined, at)).toMatch(/^\d{6}$/);
    expect(generateTotpCode('jbsw y3dp ehpk 3pxp', undefined, at)).toBe(generateTotpCode('JBSWY3DPEHPK3PXP', undefined, at));
  });

  it('makes 32-character Base32 secrets', () => {
    expect(generateTotpSecret()).toMatch(/^[A-Z2-7]{32}$/);
    expect(generateTotpSecret()).not.toBe(generateTotpSecret());
  });

  it('counts down to the next code', () => {
    expect(secondsLeft(30, 0)).toBe(30);
    expect(secondsLeft(30, 29_999)).toBe(1);
    expect(secondsLeft(60, 45_000)).toBe(15);
  });
});

describe('secrets', () => {
  it('explains what is wrong', () => {
    expect(secretProblem('JBSWY3DPEHPK3PXP')).toBeNull();
    expect(secretProblem('JBSW0')).toContain('“0”');
    expect(secretProblem('')).toContain('Enter a secret');
    expect(secretProblem('ABC')).toContain('too short');
  });
  it('drops spaces, dashes and padding', () => {
    expect(cleanSecret(' ab-cd ef== ')).toBe('ABCDEF');
  });
});

describe('otpauth addresses', () => {
  it('come back the same after a round trip', () => {
    const settings = { algorithm: 'sha256', digits: 8, period: 60 } as const;
    const uri = buildOtpAuthUri('JBSWY3DPEHPK3PXP', 'My App', 'user@example.com', settings);
    expect(uri.startsWith('otpauth://totp/')).toBe(true);
    expect(parseOtpAuthUri(uri)).toEqual({ secret: 'JBSWY3DPEHPK3PXP', issuer: 'My App', account: 'user@example.com', settings });
  });
  it('fall back to the usual settings', () => {
    expect(parseOtpAuthUri('otpauth://totp/a@b.c?secret=jbswy3dpehpk3pxp')).toMatchObject({
      issuer: '', account: 'a@b.c', settings: { algorithm: 'sha1', digits: 6, period: 30 },
    });
    expect(parseOtpAuthUri('JBSWY3DPEHPK3PXP')).toBeNull();
  });
});
