/**
 * Pattern-aware password entropy estimation.
 *
 * Naive "charset size ^ length" entropy treats every character as random,
 * which wildly overstates passwords such as "password123" or "Sunshine2024!".
 * This module segments a password into the pieces an attacker would actually
 * guess (common passwords, dictionary words, years, keyboard/alphabet runs,
 * repeated characters) and sums the cost of guessing each piece. The result
 * is a rough lower-bound style estimate, not a guarantee.
 */

import { EFF_LARGE_WORDLIST } from '@/data/effLargeWordlist';

/** Frequently used whole passwords (matched after leet normalization). */
export const COMMON_PASSWORDS: readonly string[] = [
  'password', 'password1', 'password12', 'password123', 'password1234', 'passw0rd',
  '123456', '1234567', '12345678', '123456789', '1234567890', '12345', '1234', '111111',
  '000000', '123123', '654321', '666666', '121212', '112233', '159753', '987654321',
  'qwerty', 'qwerty123', 'qwertyuiop', 'asdfgh', 'asdfghjkl', 'zxcvbnm', '1q2w3e4r', '1qaz2wsx',
  'abc123', 'abcd1234', 'admin', 'admin123', 'administrator', 'root', 'toor', 'guest',
  'letmein', 'welcome', 'welcome1', 'welcome123', 'login', 'changeme', 'secret', 'default',
  'iloveyou', 'monkey', 'dragon', 'master', 'hello', 'freedom', 'whatever', 'trustno1',
  'sunshine', 'princess', 'football', 'baseball', 'superman', 'batman', 'shadow', 'michael',
  'starwars', 'pokemon', 'computer', 'internet', 'samsung', 'google', 'mustang', 'access',
  // The two examples from xkcd 936, which are on every attacker's list.
  'troubador', 'troubadour', 'correcthorsebatterystaple', 'correct horse battery staple',
];

/** Common words people build passwords from (lowercase, 4+ letters). */
export const COMMON_WORDS: readonly string[] = [
  'password', 'pass', 'admin', 'login', 'welcome', 'secret', 'letmein', 'master', 'access',
  'sunshine', 'summer', 'winter', 'spring', 'autumn', 'monday', 'friday', 'sunday',
  'january', 'february', 'march', 'april', 'june', 'july', 'august', 'september',
  'october', 'november', 'december', 'christmas', 'happy', 'birthday',
  'love', 'iloveyou', 'lover', 'baby', 'angel', 'princess', 'prince', 'queen', 'king',
  'dragon', 'monkey', 'tiger', 'lion', 'bear', 'eagle', 'falcon', 'wolf', 'shark', 'horse',
  'puppy', 'kitty', 'kitten', 'doggy', 'cat', 'dog', 'bunny', 'butterfly',
  'football', 'baseball', 'soccer', 'hockey', 'basketball', 'golf', 'tennis', 'player',
  'superman', 'batman', 'spiderman', 'starwars', 'pokemon', 'matrix', 'ninja', 'pirate',
  'hello', 'freedom', 'whatever', 'trust', 'peace', 'money', 'cash', 'gold', 'silver',
  'diamond', 'star', 'moon', 'shadow', 'flower', 'rose', 'cherry', 'apple', 'orange',
  'banana', 'lemon', 'chocolate', 'cookie', 'coffee', 'pepper', 'ginger', 'honey', 'sugar',
  'michael', 'jennifer', 'jessica', 'ashley', 'daniel', 'thomas', 'robert', 'david',
  'charlie', 'jordan', 'hunter', 'george', 'andrew', 'joshua', 'matthew', 'william',
  'computer', 'internet', 'google', 'samsung', 'apple', 'windows', 'linux', 'secure',
  'security', 'network', 'server', 'system', 'mustang', 'ferrari', 'porsche', 'harley',
  'qwerty', 'test', 'testing', 'guest', 'user', 'default', 'changeme', 'temp', 'blue',
  'green', 'black', 'white', 'purple', 'yellow', 'silver', 'orange', 'magic', 'music',
  'rock', 'metal', 'heaven', 'hell', 'devil', 'jesus', 'god', 'family', 'friend', 'forever',
  'secret', 'office', 'company', 'work', 'home', 'house', 'world', 'earth', 'fire', 'water',
];

const KEYBOARD_ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';

const LEET_MAP: Record<string, string> = {
  '@': 'a', '4': 'a', '8': 'b', '(': 'c', '3': 'e', '6': 'g', '1': 'i', '!': 'i',
  '|': 'l', '0': 'o', '$': 's', '5': 's', '7': 't', '+': 't', '2': 'z',
};

const WORD_SET = new Set(COMMON_WORDS.filter((w) => w.length >= 4));
const COMMON_PASSWORD_SET = new Set(COMMON_PASSWORDS);
/** Words of the size people and generators string together, such as "tulipCopper". */
const LARGE_WORD_SET = new Set(EFF_LARGE_WORDLIST.filter((w) => w.length >= 5));
const MAX_WORD_LENGTH = Math.max(...COMMON_WORDS.map((w) => w.length), ...EFF_LARGE_WORDLIST.map((w) => w.length));
const PASSPHRASE_WORDS = new Set<string>([...EFF_LARGE_WORDLIST, ...COMMON_WORDS]);
/** Bits for one word picked from a passphrase-sized vocabulary (EFF list: 7,776). */
const PASSPHRASE_WORD_BITS = Math.log2(EFF_LARGE_WORDLIST.length);
/** Word-like token not in our lists: assume a ~130k-word vocabulary at most. */
const UNKNOWN_WORD_MAX_BITS = 17;
const PASSPHRASE_SEPARATOR = /[\s\-_.,+]+/;

export type SegmentKind = 'word' | 'year' | 'sequence' | 'repeat' | 'random' | 'separator';

export interface Segment {
  kind: SegmentKind;
  text: string;
  bits: number;
}

export interface EntropyEstimate {
  /** Naive charset entropy: log2(charsetSize) * length. */
  charsetBits: number;
  /** Pattern-adjusted estimate, always <= charsetBits. */
  bits: number;
  /** The whole password (ignoring case/leet/trailing digits+symbols) is a well-known password. */
  isCommonPassword: boolean;
  hasDictionaryWord: boolean;
  hasYear: boolean;
  /** Looks like a multi-word passphrase ("correct horse battery staple"). */
  isPassphrase: boolean;
  /** Number of words when isPassphrase. */
  wordCount: number;
  segments: Segment[];
}

const leetNormalize = (s: string): string =>
  s
    .toLowerCase()
    .split('')
    .map((c) => LEET_MAP[c] ?? c)
    .join('');

export const charsetSize = (password: string): number => {
  let size = 0;
  if (/[a-z]/.test(password)) size += 26;
  if (/[A-Z]/.test(password)) size += 26;
  if (/[0-9]/.test(password)) size += 10;
  if (/[^a-zA-Z0-9]/.test(password)) size += 33;
  return size;
};

/** Bits to guess one character drawn from the class it belongs to. */
const charBits = (c: string): number => {
  if (/[a-z]/.test(c) || /[A-Z]/.test(c)) return Math.log2(26);
  if (/[0-9]/.test(c)) return Math.log2(10);
  return Math.log2(33);
};

/** Bits for the capitalization pattern of a dictionary word. */
const capitalizationBits = (word: string): number => {
  if (word === word.toLowerCase()) return 0;
  if (word === word.toUpperCase()) return 1;
  if (word[0] === word[0].toUpperCase() && word.slice(1) === word.slice(1).toLowerCase()) return 1;
  // Arbitrary mixed case: one bit per uppercase letter, capped by the word length.
  const uppers = (word.match(/[A-Z]/g) || []).length;
  return Math.min(word.length, uppers + 1);
};

/** Length of a run (ascending or descending, alphabet/digits/keyboard rows) starting at i. */
const sequenceRunLength = (lower: string, i: number): number => {
  const sources = [ALPHABET, DIGITS, ...KEYBOARD_ROWS];
  let best = 0;
  for (const src of sources) {
    for (const dir of [1, -1]) {
      const start = src.indexOf(lower[i]);
      if (start === -1) continue;
      let len = 1;
      while (
        i + len < lower.length &&
        start + dir * len >= 0 &&
        start + dir * len < src.length &&
        lower[i + len] === src[start + dir * len]
      ) {
        len++;
      }
      best = Math.max(best, len);
    }
  }
  return best;
};

export function estimateEntropy(password: string): EntropyEstimate {
  const size = charsetSize(password);
  const charsetBits = size > 0 ? Math.log2(size) * password.length : 0;

  const lower = password.toLowerCase();
  const normalized = leetNormalize(password);

  // Whole-password check: strip trailing digits/symbols ("password123!", "Qwerty1")
  // and compare against the common password list.
  const core = leetNormalize(password.replace(/[^a-zA-Z]+$/, ''));
  const isCommonPassword =
    COMMON_PASSWORD_SET.has(lower) ||
    COMMON_PASSWORD_SET.has(normalized) ||
    (core.length >= 4 && COMMON_PASSWORD_SET.has(core) && password.length - core.length <= 4);

  // Multi-word passphrase: an attacker guesses whole words, not characters.
  const tokens = password.split(PASSPHRASE_SEPARATOR).filter(Boolean);
  const separators = password.match(new RegExp(PASSPHRASE_SEPARATOR.source, 'g')) || [];
  if (!isCommonPassword && tokens.length >= 3 && separators.length >= tokens.length - 1) {
    const segments: Segment[] = [];
    let words = 0;
    for (const token of tokens) {
      if (/^[a-zA-Z]+$/.test(token)) {
        words++;
        // Known words, and anything that reads like an ordinary word, count as one
        // pick from a common vocabulary. Only vowel-less / very long letter runs are
        // treated as (capped) random letters.
        const lower = token.toLowerCase();
        const wordLike = PASSPHRASE_WORDS.has(lower) || (lower.length <= 12 && /[aeiouy]/.test(lower));
        const base = wordLike
          ? PASSPHRASE_WORD_BITS
          : Math.min(token.length * Math.log2(26), UNKNOWN_WORD_MAX_BITS);
        segments.push({ kind: 'word', text: token, bits: base + capitalizationBits(token) });
      } else {
        const inner = estimateEntropy(token);
        segments.push(...inner.segments);
      }
    }
    // Separators: one uniform choice from a handful of common ones, or a few bits if they vary.
    const distinctSeparators = new Set(separators).size;
    const separatorBits = distinctSeparators <= 1 ? 2 : 2 + separators.length;
    segments.push({ kind: 'separator', text: separators.join(''), bits: separatorBits });

    const bits = Math.min(
      charsetBits,
      segments.reduce((sum, seg) => sum + seg.bits, 0)
    );
    return {
      charsetBits,
      bits,
      isCommonPassword: false,
      hasDictionaryWord: words > 0,
      hasYear: segments.some((seg) => seg.kind === 'year'),
      isPassphrase: words >= 3,
      wordCount: words,
      segments,
    };
  }

  const segments: Segment[] = [];
  let i = 0;
  while (i < password.length) {
    // Year 1900-2099
    const yearMatch = /^(19|20)\d\d/.exec(password.slice(i));
    if (yearMatch) {
      segments.push({ kind: 'year', text: yearMatch[0], bits: Math.log2(200) });
      i += 4;
      continue;
    }

    // Longest dictionary word (leet-aware), minimum 4 characters
    let wordLen = 0;
    let wordBits = 0;
    for (let len = Math.min(MAX_WORD_LENGTH, password.length - i); len >= 4; len--) {
      if (WORD_SET.has(normalized.slice(i, i + len))) wordBits = Math.log2(WORD_SET.size);
      else if (LARGE_WORD_SET.has(lower.slice(i, i + len))) wordBits = PASSPHRASE_WORD_BITS;
      else continue;
      wordLen = len;
      break;
    }
    if (wordLen > 0) {
      const text = password.slice(i, i + wordLen);
      const leetSubs = text.split('').filter((c) => LEET_MAP[c] !== undefined).length;
      const bits = wordBits + capitalizationBits(text) + leetSubs;
      segments.push({ kind: 'word', text, bits });
      i += wordLen;
      continue;
    }

    // Repeated character run (aaa, 1111)
    let rep = 1;
    while (i + rep < password.length && password[i + rep] === password[i]) rep++;
    if (rep >= 3) {
      segments.push({ kind: 'repeat', text: password.slice(i, i + rep), bits: charBits(password[i]) + Math.log2(rep) });
      i += rep;
      continue;
    }

    // Alphabet / digit / keyboard run (abc, 123, 987, qwer)
    const seq = sequenceRunLength(lower, i);
    if (seq >= 3) {
      // Start character + direction + length
      segments.push({ kind: 'sequence', text: password.slice(i, i + seq), bits: charBits(password[i]) + 1 + Math.log2(seq) });
      i += seq;
      continue;
    }

    // An attacker doesn't know which class each unpatterned character belongs to.
    segments.push({ kind: 'random', text: password[i], bits: Math.log2(size) });
    i += 1;
  }

  // Each non-random segment adds a little uncertainty about how the pieces combine.
  const structured = segments.filter((s) => s.kind !== 'random').length;
  let bits = segments.reduce((sum, s) => sum + s.bits, 0) + Math.max(0, structured - 1);

  if (isCommonPassword) {
    // Top of every cracking list: a few thousand guesses at most.
    bits = Math.min(bits, 12);
  }

  bits = Math.min(bits, charsetBits);

  return {
    charsetBits,
    bits,
    isCommonPassword,
    hasDictionaryWord: segments.some((s) => s.kind === 'word'),
    hasYear: segments.some((s) => s.kind === 'year'),
    isPassphrase: false,
    wordCount: 0,
    segments,
  };
}
