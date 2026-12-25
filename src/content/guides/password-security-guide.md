---
title: How to make and store passwords that hold up
seoTitle: "How to Create Strong Passwords: Length, Entropy and Storage"
description: How long a password needs to be, why random beats clever, how to use a password manager, and how to hash passwords correctly if you store them for others.
tool: password-generator
date: 2025-09-07
updated: 2026-12-25
related: diceware-passphrase-guide, password-strength-analysis-without-breach-database
---
Use a different random password for every account, let a password manager remember them, and memorize one long passphrase for the manager. That covers most of what can go wrong. The rest of this guide explains why, and what changes when you store other people's passwords.

## How passwords are lost

- **Reuse.** One site leaks its database, and the same email and password are tried on hundreds of others. This is called credential stuffing, and it needs no guessing at all.
- **Phishing.** A fake sign-in page collects the password. Its strength makes no difference.
- **Guessing after a leak.** Leaked databases usually hold hashes. An attacker tries passwords against them on their own hardware, billions of times a second if the hash is a fast one.

A unique password limits the first, a password manager helps with the second because it won't fill in a password on the wrong address, and a random password defeats the third.

## Random beats clever

People pick from a small set of patterns: a word, a capital at the front, a year and a symbol at the end. Guessing tools start with those patterns. `Summer2024!` has 11 characters of four kinds and falls within seconds.

What counts is how many equally likely passwords yours was picked from. That is measured in bits, and each bit doubles the work.

| Password | Bits | Fast hash, 100 billion guesses/s |
|----------|------|----------------------------------|
| 8 random characters | 52 | 5 hours |
| 12 random characters | 78 | 34 thousand years |
| 16 random characters | 103 | Longer than the age of the universe |
| 4 random words | 52 | 5 hours |
| 6 random words | 78 | 35 thousand years |

The numbers hold only for passwords made by a generator. The [Password Generator](/password-generator) shows them for each password it makes.

## Characters or words

Use **random characters** for everything a password manager fills in for you. Nobody has to type or remember them, so 16 to 20 characters cost nothing.

Use **random words** for the few you type yourself: the password manager, your computer, disk encryption. Six words from the [EFF word list](https://www.eff.org/dice) are strong and can be learned in a few days. Let the generator or a set of dice pick the words. A sentence you like is much weaker than the same number of random words. [Diceware passphrases](/blog/diceware-passphrase-guide) shows how, step by step.

## Setting up a password manager

1. Pick one. The manager built into your browser or phone is fine if you use a single ecosystem.
2. Make a six-word passphrase for it. Write it down and keep the paper at home until you know it by heart.
3. Switch on [two-factor authentication](/blog/two-factor-authentication-guide) for the manager and for your email account. Your email can reset everything else.
4. Change the passwords that matter first: email, bank, phone provider, cloud storage. Change the others when you next sign in.

Change a password when it has leaked, when you shared it, or when it is reused. Changing good passwords on a schedule leads to weaker ones, and NIST advises against it.

## If you store passwords for your users

Never store the password itself, and never use a plain SHA-256 or MD5 hash. They are built to be fast, which helps the attacker. Use a slow password hash:

| Function | Settings recommended by OWASP |
|----------|-------------------------------|
| Argon2id | 19 MiB of memory, 2 iterations, 1 thread |
| scrypt | N = 2^17, r = 8, p = 1 |
| bcrypt | Cost of 10 or more. Reads only the first 72 bytes |
| PBKDF2-SHA-256 | 600,000 iterations |

- Ask for at least 15 characters, or 8 if a second factor is always required. Those are the minimums in NIST's 2025 guidelines.
- Accept at least 64 characters, and spaces, so that passphrases and password managers work.
- Don't demand a mix of character types. Check new passwords against a list of leaked ones instead.
- Allow pasting into the password field.
- Limit sign-in attempts by account and by address.

## Generating a password in code

`Math.random()` can be predicted. Use the cryptographic generator, and avoid `% length` on its own, because it makes some characters more likely than others:

```javascript
function randomPassword(length = 20) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  const limit = 256 - (256 % alphabet.length);
  let password = '';
  while (password.length < length) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    // Bytes above the limit would favor the first characters, so skip them.
    if (byte < limit) password += alphabet[byte % alphabet.length];
  }
  return password;
}
```

This runs in browsers and in Node.js 19 or later without imports.
