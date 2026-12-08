/** Cryptographically secure, unbiased random helpers (rejection sampling). */

/** Uniform random integer in [0, n). */
export function randomIndex(n: number): number {
  if (!Number.isInteger(n) || n <= 0 || n > 0x100000000) {
    throw new RangeError('randomIndex: n must be an integer in 1..2^32');
  }
  const limit = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % n;
}

/** Random string of `length` characters drawn uniformly from `alphabet`. */
export function randomString(length: number, alphabet: string): string {
  if (alphabet.length === 0) throw new Error('randomString: empty alphabet');
  return Array.from({ length }, () => alphabet[randomIndex(alphabet.length)]).join('');
}

/** Characters commonly confused with each other when read or typed. */
export const SIMILAR_CHARS = 'iIl1Lo0O';

export interface PasswordCharsetOptions {
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeSimilar: boolean;
  excludeAmbiguous: boolean;
}

export const PASSWORD_SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const AMBIGUOUS_SYMBOLS = '{}[]\\|;:\'",./<>?';

/** Build the alphabet for the random password generator from its options. */
export function buildPasswordCharset(o: PasswordCharsetOptions): string {
  let charset = '';
  if (o.uppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (o.lowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
  if (o.numbers) charset += '0123456789';
  if (o.symbols) charset += PASSWORD_SYMBOLS;
  if (o.excludeSimilar) charset = [...charset].filter((c) => !SIMILAR_CHARS.includes(c)).join('');
  if (o.excludeAmbiguous) charset = [...charset].filter((c) => !AMBIGUOUS_SYMBOLS.includes(c)).join('');
  return charset;
}
