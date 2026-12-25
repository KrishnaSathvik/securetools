---
title: "Encryption, encoding and hashing: which one do you need?"
seoTitle: "Encryption vs Encoding vs Hashing: What to Use and When"
description: Base64 hides nothing, a hash can't be undone, and encryption needs a key. How to tell them apart, and which algorithm to pick for files, passwords and tokens.
tool: text-encryptor
date: 2025-09-07
updated: 2026-12-25
related: what-securetools-text-encryptor-does, password-security-guide
---
The three are often mixed up because all of them turn readable text into something that looks scrambled. The difference is who can turn it back.

| | Can be reversed by | Use it for | Examples |
|---|---|---|---|
| Encoding | Anyone | Fitting data into a format | Base64, URL encoding, hex |
| Encryption | Whoever has the key | Keeping data secret | AES-GCM, ChaCha20-Poly1305 |
| Hashing | Nobody | Comparing without keeping the original | SHA-256, Argon2id |

## Encoding hides nothing

Base64 rewrites data with 64 plain characters so that it survives email, JSON or a header. There is no key:

```text
user:s3cret   →   dXNlcjpzM2NyZXQ=
```

That string is what HTTP Basic authentication sends with every request. It looks scrambled and takes a second to undo, for example with the Base64 option of the [Text Encryptor](/text-encryptor). The same is true of the first two parts of a JWT. Anyone who holds the token can read them, so don't put anything private in there.

## Encryption needs a key

**Symmetric** encryption uses the same key to lock and unlock. It is fast and copes with large amounts of data. Files, disks, backups and database fields use it, nearly always with AES.

**Asymmetric** encryption uses a pair: a public key that locks and a private key that unlocks. It is slow and handles only small pieces of data, so in practice it protects a symmetric key that then encrypts the rest. HTTPS, SSH and messaging apps are built this way.

### Which algorithm

- **AES-256-GCM** is the usual choice and is built into every platform. It also detects changes: if a single bit is altered, decryption fails.
- **ChaCha20-Poly1305** gives the same guarantees and is faster on devices without AES hardware.
- Avoid **AES-ECB**, which shows repeating patterns in the data, and **AES-CBC** without a separate integrity check.

### The mistake that breaks GCM

GCM needs a nonce, also called an IV: 12 bytes that must never repeat with the same key. If one does repeat, an attacker can work out parts of both messages and forge new ones. Make a new random nonce for each message and store it in front of the ciphertext. It isn't secret. With random nonces, NIST allows at most 2^32 messages, about 4 billion, before you have to change the key.

## Hashing goes one way

A hash turns any input into a fixed number of bytes. The same input always gives the same hash, and there is no way back except guessing.

- Use **SHA-256** to check that a file arrived intact or to compare large data.
- Use **HMAC-SHA-256** when the hash also has to prove who made it, as in webhook signatures. It mixes a secret key in.
- Use **Argon2id**, scrypt or bcrypt for passwords. They are slow on purpose. The [password guide](/blog/password-security-guide) lists settings.

Encrypting passwords in a database is a mistake too, because whoever takes the key along with the data can read them all.

## Pick by the job

| You want to | Use |
|-------------|-----|
| Send binary data in JSON | Base64 |
| Put a value in a query string | URL encoding |
| Keep a file or note secret | AES-256-GCM |
| Check a user's password | Argon2id or bcrypt |
| Verify a webhook | HMAC-SHA-256 |
| Check a download | SHA-256 |
| Let a server prove something to anyone | Ed25519 signature |

## The key is the hard part

The algorithm is almost never what fails. Keys end up in a git repository, in a log file, or in the same database as the data they protect.

- Keep keys in a secret manager or the operating system's key store.
- Use separate keys for separate purposes and for test and production.
- Put a key ID next to the ciphertext, so you can change keys without encrypting everything again at once.
- Don't write the cryptography yourself. Use the platform's API, or a library such as libsodium that leaves few choices to get wrong.

For what that looks like in a browser, see [how to encrypt text with AES-GCM in JavaScript](/blog/what-securetools-text-encryptor-does).
