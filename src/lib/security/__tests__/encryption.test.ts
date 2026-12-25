import { describe, expect, it } from 'vitest';
import { decodeBase64, decodeUrl, decryptText, encodeBase64, encodeUrl, encryptText, rot13 } from '../encryption';

describe('passphrase encryption', () => {
  it('gives the text back, with a new result each time', async () => {
    const text = 'Meet at 7. Grüße 🌍\nsecond line';
    const [a, b] = await Promise.all([encryptText(text, 'pass phrase'), encryptText(text, 'pass phrase')]);
    expect(a).not.toBe(b);
    expect(a.startsWith('ST2.')).toBe(true);
    expect(await decryptText(a, 'pass phrase')).toBe(text);
    // Mail programs wrap long lines.
    expect(await decryptText(a.replace(/(.{20})/g, '$1\n'), 'pass phrase')).toBe(text);
  });

  it('rejects a wrong passphrase, changed text and other text', async () => {
    const sealed = await encryptText('hello', 'right');
    await expect(decryptText(sealed, 'wrong')).rejects.toThrow('Wrong passphrase');
    const at = 40;
    const changed = sealed.slice(0, at) + (sealed[at] === 'A' ? 'B' : 'A') + sealed.slice(at + 1);
    await expect(decryptText(changed, 'right')).rejects.toThrow('Wrong passphrase');
    await expect(decryptText('not encrypted!', 'x')).rejects.toThrow('isn’t text encrypted');
    await expect(decryptText('ST2.AAAA', 'x')).rejects.toThrow('too short');
  });

  it('still opens text made with the first version of the tool', async () => {
    // Made with the code that was live until December 2026.
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const enc = new TextEncoder();
    const material = await crypto.subtle.importKey('raw', enc.encode('old pass'), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: iv, iterations: 100000, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode('old note')));
    const old = btoa(String.fromCharCode(...iv, ...sealed));
    expect(await decryptText(old, 'old pass')).toBe('old note');
  });

  it('handles large text', async () => {
    const text = 'x'.repeat(300_000);
    expect(await decryptText(await encryptText(text, 'p'), 'p')).toBe(text);
  });
});

describe('encodings', () => {
  it('Base64 works with any text, URL-safe input and missing padding', () => {
    expect(encodeBase64('Grüße 🌍')).toBe('R3LDvMOfZSDwn4yN');
    expect(decodeBase64('R3LDvMOfZSDwn4yN')).toBe('Grüße 🌍');
    expect(decodeBase64('PDw_Pz8-Pg')).toBe('<<???>>');
    expect(() => decodeBase64('%%%')).toThrow('isn’t valid Base64');
    expect(() => decodeBase64('/w==')).toThrow('binary data');
  });
  it('URL encoding', () => {
    expect(encodeUrl('a b&c=d/é')).toBe('a%20b%26c%3Dd%2F%C3%A9');
    expect(decodeUrl('a%20b')).toBe('a b');
    expect(() => decodeUrl('100%')).toThrow('hex digits');
  });
  it('ROT13 undoes itself', () => {
    expect(rot13('Hello, World 42')).toBe('Uryyb, Jbeyq 42');
    expect(rot13(rot13('Hello'))).toBe('Hello');
  });
});
