---
title: How TOTP two-factor authentication works, with code
seoTitle: "How TOTP Works: Two-Factor Codes Explained With Code"
description: How authenticator apps turn a secret and the time into a 6-digit code, how to check codes on your server, and how TOTP compares with SMS and passkeys.
tool: two-factor-auth
date: 2025-09-07
updated: 2026-12-25
related: totp-qr-code-otpauth-uri, totp-secrets-qr-codes-safety-guide
---
An authenticator app and a server share one secret. Each of them combines that secret with the current time and gets the same six digits. Nothing is sent between them, which is why the app works in airplane mode. The method is called TOTP and is described in RFC 6238.

You can watch it happen in the [2FA Generator](/two-factor-auth): paste a secret and compare its code with the one in your app.

## From secret to code

1. Take the Unix time in seconds, divide it by 30 and drop the remainder. This is the counter. It goes up by one every 30 seconds.
2. Write the counter as 8 bytes and compute an HMAC-SHA-1 over it, with the secret as the key.
3. Use the last 4 bits of the result as a position, and read 4 bytes from there.
4. Clear the top bit, take the number modulo 1,000,000 and pad it with zeros to six digits.

Here is all of it in Node.js, with no libraries:

```javascript
import { createHmac } from 'node:crypto';

function base32Decode(text) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const char of text.replace(/[\s=-]/g, '').toUpperCase()) {
    const value = alphabet.indexOf(char);
    if (value < 0) throw new Error(`Not Base32: ${char}`);
    bits += value.toString(2).padStart(5, '0');
  }
  const bytes = bits.match(/.{8}/g) ?? [];
  return Buffer.from(bytes.map((b) => parseInt(b, 2)));
}

function totp(secret, now = Date.now()) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(now / 1000 / 30)));
  const hash = createHmac('sha1', base32Decode(secret)).update(counter).digest();
  const at = hash[hash.length - 1] & 0x0f;
  const number = hash.readUInt32BE(at) & 0x7fffffff;
  return String(number % 1_000_000).padStart(6, '0');
}

console.log(totp('JBSWY3DPEHPK3PXP'));
```

Paste `JBSWY3DPEHPK3PXP` into the [2FA Generator](/two-factor-auth) and you get the same number. SHA-1 is broken for signatures, but not for this use, so there is no need to worry when you see it here.

## What is in the QR code

The QR code is only a text address:

```text
otpauth://totp/Example%20App:user%40example.com?secret=JBSWY3DPEHPK3PXP&issuer=Example%20App
```

| Part | Meaning |
|------|---------|
| `totp` | Codes based on time. `hotp` uses a counter instead |
| `Example App:user@example.com` | The name shown in the app |
| `secret` | The shared secret in Base32, without padding |
| `issuer` | The service name again, which apps use for grouping |
| `algorithm`, `digits`, `period` | Left out when they are SHA1, 6 and 30 |

Keep the defaults if you are building this. Several apps ignore the last three settings and show wrong codes without a warning. [How to make a TOTP QR code for your own app](/blog/totp-qr-code-otpauth-uri) has the code and the usual mistakes.

## Checking a code on the server

The math is the easy part. These points decide whether it is safe:

- **Allow one step either way.** Clocks drift and people type slowly. Accept the previous, current and next code, and no more.
- **Accept each code once.** Store the counter of the last code that worked and refuse that counter or an older one. Otherwise someone who saw the code can use it again within the window.
- **Limit attempts.** Six digits are a million possibilities, with three valid at any time. Lock or slow down after about five wrong codes.
- **Confirm before switching it on.** Ask for one valid code when someone sets it up. That proves the app has the right secret.
- **Encrypt stored secrets.** You need the real secret for every check, so it can't be hashed like a password. Keep the encryption key outside the database.
- **Ask again for important changes.** A new password, email address or 2FA device deserves a fresh code.

Use a maintained library, such as `otplib` for Node.js or `pyotp` for Python, and spend your time on the list above. Give each user a random secret of 20 bytes, which is 32 Base32 characters. Recent versions of `otplib` refuse secrets under 16 bytes by default, and that includes the 10-byte sample used on this page.

## When a code is refused

A wrong clock is the most common reason. A device that is 90 seconds off shows a correct code for the wrong moment. Switch on automatic time on the phone, and check that your server syncs with NTP.

If the clocks are right, the secret is usually incomplete or from an earlier setup. Setting up 2FA again makes a new secret, and the old entry in the app stops working.

## TOTP, SMS or passkeys

| Method | Stops leaked passwords | Stops phishing | Main weakness |
|--------|------------------------|----------------|---------------|
| SMS code | Yes | No | Phone numbers can be taken over |
| TOTP app | Yes | No | A fake site can pass the code on in real time |
| Security key or passkey | Yes | Yes | Needs a plan for lost devices |

Use passkeys or security keys where a service offers them. TOTP is the next best choice and works almost everywhere. SMS is still far better than a password alone.

Whatever you choose, plan for the day the phone is lost. The guide on [where to keep TOTP secrets, QR codes and backup codes](/blog/totp-secrets-qr-codes-safety-guide) covers that.
