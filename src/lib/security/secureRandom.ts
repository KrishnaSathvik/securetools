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

const CLASS_POOLS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: PASSWORD_SYMBOLS,
} as const;

/** In-place Fisher-Yates shuffle using the CSPRNG. */
export function secureShuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/**
 * Random password that contains at least one character from every selected
 * class (when length allows), drawn from the same filtered pool as
 * buildPasswordCharset, then shuffled so the guaranteed characters are not
 * in predictable positions.
 */
export function generatePassword(length: number, o: PasswordCharsetOptions): string {
  const charset = buildPasswordCharset(o);
  if (charset.length === 0) throw new Error('No character types selected');

  const required: string[] = [];
  (Object.keys(CLASS_POOLS) as (keyof typeof CLASS_POOLS)[]).forEach((cls) => {
    if (!o[cls]) return;
    const pool = [...CLASS_POOLS[cls]].filter((c) => charset.includes(c)).join('');
    if (pool.length > 0) required.push(pool[randomIndex(pool.length)]);
  });

  const chars = required.slice(0, length);
  while (chars.length < length) chars.push(charset[randomIndex(charset.length)]);
  return secureShuffle(chars).join('');
}

/** `count` words drawn uniformly and independently from `list`. */
export function randomWords(count: number, list: readonly string[]): string[] {
  if (list.length === 0) throw new Error('randomWords: empty list');
  return Array.from({ length: count }, () => list[randomIndex(list.length)]);
}
