---
title: Encrypt text with AES-GCM in JavaScript, step by step
seoTitle: "AES-GCM Encryption in JavaScript With a Passphrase (Web Crypto)"
description: Working Web Crypto code that encrypts text with a passphrase, the exact format the SecureTools Text Encryptor writes, and a Python script that reads it.
tool: text-encryptor
date: 2026-06-24
updated: 2026-12-25
related: understanding-encryption, browser-security-tools-honestly-explained
---
Browsers have a full cryptography API built in, so encrypting text with a passphrase takes about 30 lines and no libraries. This is the method behind the [Text Encryptor](/text-encryptor), with the reasons for each step.

## The four steps

1. Make a random 16-byte salt and a random 12-byte IV.
2. Turn the passphrase into a 256-bit key with PBKDF2.
3. Encrypt the text with AES-GCM.
4. Join salt, IV and ciphertext, and write them as Base64.

## Encrypting

```javascript
const ROUNDS = 600_000;

async function deriveKey(passphrase, salt, use) {
  const material = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    [use]
  );
}

async function encryptText(text, passphrase) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt, 'encrypt');
  const sealed = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv }, key, new TextEncoder().encode(text)
  );
  const all = new Uint8Array([...salt, ...iv, ...new Uint8Array(sealed)]);
  return 'ST2.' + btoa(Array.from(all, (b) => String.fromCharCode(b)).join(''));
}
```

## Decrypting

```javascript
async function decryptText(encrypted, passphrase) {
  const all = Uint8Array.from(atob(encrypted.slice(4)), (c) => c.charCodeAt(0));
  const key = await deriveKey(passphrase, all.slice(0, 16), 'decrypt');
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: all.slice(16, 28) }, key, all.slice(28)
  );
  return new TextDecoder().decode(plain);
}
```

`decrypt` throws an `OperationError` when the passphrase is wrong or when anything in the ciphertext was changed. The two can't be told apart, and that is on purpose. `crypto.subtle` exists only on HTTPS pages and on localhost.

## Why each part is there

| Part | Reason |
|------|--------|
| Salt | Two people with the same passphrase get different keys, so guesses can't be prepared in advance |
| 600,000 rounds | Makes every guess cost a noticeable amount of work. This is OWASP's current number for PBKDF2 with SHA-256 |
| IV | Lets you encrypt the same text twice without the results matching. It must never repeat with the same key |
| GCM tag | The last 16 bytes. They reveal any change to the ciphertext |

The salt and the IV are not secret. They are stored in front of the ciphertext, because decryption needs them.

## Reading the result somewhere else

The output isn't tied to this site. With Python and the `cryptography` package:

```python
import base64
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

def decrypt_text(encrypted, passphrase):
    data = base64.b64decode(encrypted.removeprefix("ST2."))
    salt, iv, sealed = data[:16], data[16:28], data[28:]
    kdf = PBKDF2HMAC(hashes.SHA256(), 32, salt, 600_000)
    key = kdf.derive(passphrase.encode())
    return AESGCM(key).decrypt(iv, sealed, None).decode()
```

Text made with the tool before December 2026 has no `ST2.` in front. It used the IV as the salt and 100,000 rounds. The tool still opens it. Encrypt it again if you plan to keep it.

## What this protects, and what it doesn't

It protects the text while it is stored or sent. Someone who gets hold of it has to guess the passphrase, and with six random words or 16 random characters that is out of reach. With `summer2024` it is not.

It doesn't protect against:

- malware or a browser extension that reads the page while you type
- someone who gets the passphrase, for example because it was sent in the same chat
- loss of the passphrase, since there is no reset

For files, use a tool made for them, such as `age` or 7-Zip with AES-256. For passwords, use a password manager. For an application's own data, use random keys from a secret manager in place of a passphrase, and skip PBKDF2.
