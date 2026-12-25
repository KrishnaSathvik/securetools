import { PASSWORD_SYMBOLS, SIMILAR_CHARS, randomIndex, randomString } from './secureRandom';

export type DataKind = 'string' | 'uuid' | 'bytes' | 'integer' | 'decimal';
export type ByteFormat = 'hex' | 'base64' | 'base64url';

export interface DataOptions {
  kind: DataKind;
  count: number;
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeSimilar: boolean;
  /** Characters to use in place of the sets above. */
  custom: string;
  bytes: number;
  format: ByteFormat;
  min: number;
  max: number;
  decimals: number;
}

export const MAX_COUNT = 1000;
export const MAX_LENGTH = 1024;

export const uuidV4 = (): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
};

export const randomBytes = (length: number, format: ByteFormat): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  if (format === 'hex') return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const base64 = btoa(String.fromCharCode(...bytes));
  return format === 'base64' ? base64 : base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

/** Random number in [0, 1) with the full 53 bits a JavaScript number can hold. */
const randomUnit = (): number => {
  const [high, low] = crypto.getRandomValues(new Uint32Array(2));
  return ((high >>> 5) * 2 ** 26 + (low >>> 6)) / 2 ** 53;
};

const whole = (value: number, name: string, min: number, max: number) => {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${name} must be a whole number from ${min} to ${max.toLocaleString('en-US')}.`);
  }
};

const makeOne = (o: DataOptions): (() => string) => {
  switch (o.kind) {
    case 'uuid':
      return uuidV4;
    case 'bytes':
      whole(o.bytes, 'Bytes', 1, MAX_LENGTH);
      return () => randomBytes(o.bytes, o.format);
    case 'string': {
      whole(o.length, 'Length', 1, MAX_LENGTH);
      let alphabet = [...new Set(o.custom)].join('');
      if (!alphabet) {
        if (o.uppercase) alphabet += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (o.lowercase) alphabet += 'abcdefghijklmnopqrstuvwxyz';
        if (o.numbers) alphabet += '0123456789';
        if (o.symbols) alphabet += PASSWORD_SYMBOLS;
        if (o.excludeSimilar) alphabet = [...alphabet].filter((c) => !SIMILAR_CHARS.includes(c)).join('');
      }
      if (!alphabet) throw new Error('Tick at least one set of characters, or enter your own.');
      // Split by character, so that emoji in a custom set stay whole.
      const chars = [...alphabet];
      if (chars.length === alphabet.length) return () => randomString(o.length, alphabet);
      return () => Array.from({ length: o.length }, () => chars[randomIndex(chars.length)]).join('');
    }
    case 'integer':
      if (!Number.isSafeInteger(o.min) || !Number.isSafeInteger(o.max)) throw new Error('Minimum and maximum must be whole numbers.');
      if (o.min > o.max) throw new Error('The minimum is larger than the maximum.');
      if (o.max - o.min + 1 > 2 ** 32) throw new Error('This range is too wide. It can hold at most 4,294,967,296 values.');
      return () => String(o.min + randomIndex(o.max - o.min + 1));
    case 'decimal':
      if (!Number.isFinite(o.min) || !Number.isFinite(o.max)) throw new Error('Minimum and maximum must be numbers.');
      if (o.min > o.max) throw new Error('The minimum is larger than the maximum.');
      whole(o.decimals, 'Decimal places', 0, 10);
      return () => (o.min + randomUnit() * (o.max - o.min)).toFixed(o.decimals);
  }
};

/** One value on each line. Throws an Error with a message for the reader when an option is off. */
export const generateData = (options: DataOptions): string => {
  whole(options.count, 'How many', 1, MAX_COUNT);
  const make = makeOne(options);
  return Array.from({ length: options.count }, make).join('\n');
};
