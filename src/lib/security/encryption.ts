/**
 * Passphrase encryption with AES-256-GCM, and the plain encodings next to it.
 *
 * Current format: "ST2." + Base64(salt[16] | iv[12] | ciphertext and tag),
 * key from PBKDF2-HMAC-SHA-256 with 600,000 rounds.
 * First format, still readable: Base64(iv[12] | ciphertext and tag), with the
 * iv also used as the salt and 100,000 rounds.
 */
const PREFIX = 'ST2.';
const SALT_BYTES = 16;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const ROUNDS = 600_000;
const FIRST_FORMAT_ROUNDS = 100_000;

const toBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  // In slices, because a spread over a large array overflows the call stack.
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
};

const fromBase64 = (text: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

const deriveKey = async (passphrase: string, salt: Uint8Array<ArrayBuffer>, iterations: number, use: 'encrypt' | 'decrypt') => {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    [use]
  );
};

export const encryptText = async (text: string, passphrase: string): Promise<string> => {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await deriveKey(passphrase, salt, ROUNDS, 'encrypt');
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text)));
  const all = new Uint8Array(SALT_BYTES + IV_BYTES + sealed.length);
  all.set(salt);
  all.set(iv, SALT_BYTES);
  all.set(sealed, SALT_BYTES + IV_BYTES);
  return PREFIX + toBase64(all);
};

export const decryptText = async (encrypted: string, passphrase: string): Promise<string> => {
  const compact = encrypted.replace(/\s/g, '');
  const current = compact.startsWith(PREFIX);
  let bytes: Uint8Array<ArrayBuffer>;
  try {
    bytes = fromBase64(current ? compact.slice(PREFIX.length) : compact);
  } catch {
    throw new Error('This isn’t text encrypted with this tool. Encrypted text starts with ST2.');
  }
  const saltBytes = current ? SALT_BYTES : 0;
  if (bytes.length < saltBytes + IV_BYTES + TAG_BYTES) {
    throw new Error('The encrypted text is too short. Part of it may be missing.');
  }
  const iv = bytes.slice(saltBytes, saltBytes + IV_BYTES);
  const salt = current ? bytes.slice(0, SALT_BYTES) : iv;
  const key = await deriveKey(passphrase, salt, current ? ROUNDS : FIRST_FORMAT_ROUNDS, 'decrypt');
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, bytes.slice(saltBytes + IV_BYTES));
    return new TextDecoder().decode(plain);
  } catch {
    throw new Error('Wrong passphrase, or the encrypted text was changed.');
  }
};

export const encodeBase64 = (text: string): string => toBase64(new TextEncoder().encode(text));

export const decodeBase64 = (text: string): string => {
  // Accept line breaks and the URL-safe alphabet used in JWTs.
  const normal = text.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  let bytes: Uint8Array<ArrayBuffer>;
  try {
    bytes = fromBase64(normal.padEnd(Math.ceil(normal.length / 4) * 4, '='));
  } catch {
    throw new Error('This isn’t valid Base64.');
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('This is valid Base64, but it holds binary data and not text.');
  }
};

export const encodeUrl = (text: string): string => {
  try {
    return encodeURIComponent(text);
  } catch {
    throw new Error('This text has half of a surrogate pair in it, which can’t be encoded.');
  }
};

export const decodeUrl = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    throw new Error('A % sign in this text isn’t followed by two valid hex digits.');
  }
};

/** Shift letters by 13. Doing it twice gives the original back. */
export const rot13 = (text: string): string =>
  text.replace(/[a-z]/gi, (char) => {
    const start = char <= 'Z' ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - start + 13) % 26) + start);
  });
