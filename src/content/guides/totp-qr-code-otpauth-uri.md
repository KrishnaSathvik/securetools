---
title: How to make a TOTP QR code for your own app
seoTitle: "How to Create a TOTP QR Code From an otpauth URI"
description: Build the otpauth address, turn it into a QR code in Node.js or Python, and avoid the encoding mistakes that lead to wrong names, wrong codes or failed scans.
tool: two-factor-auth
date: 2026-12-25
updated: 2026-12-25
related: two-factor-authentication-guide, totp-secrets-qr-codes-safety-guide
---
A TOTP QR code is a short text address drawn as a picture. The address starts with `otpauth://totp/` and holds the secret key and the name of the account. Any QR library can draw it. Nearly everything that goes wrong comes from how the address is written.

To see one, open the [2FA Generator](/two-factor-auth), fill in a service name and an account, and read the address under the QR code.

## What the address looks like

```text
otpauth://totp/Example%20App:user%40example.com?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&issuer=Example%20App
```

- **Label.** The service name, a colon, and the account name. Encode the two names separately and leave the colon between them as it is. Neither name may contain a colon of its own.
- **`secret`.** The shared key in Base32: capital letters A to Z and digits 2 to 7. Leave off the `=` signs at the end. Use 20 random bytes, which make 32 characters.
- **`issuer`.** The service name again. Many apps use it to tell accounts apart and some read only the label, so send both.
- **`algorithm`, `digits` and `period`.** Leave them out. Apps then use SHA-1, 6 digits and 30 seconds. Some apps ignore other values and show codes that never work.

There is no finished standard for this format. It started with Google Authenticator, other apps copied it, and the IETF only has drafts. That is why the plain defaults are the safe choice.

## Make the QR code in Node.js

This uses the `qrcode` package for the picture and nothing else:

```javascript
import { randomBytes } from 'node:crypto';
import QRCode from 'qrcode';

function base32Encode(bytes) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const byte of bytes) bits += byte.toString(2).padStart(8, '0');
  return bits.match(/.{1,5}/g).map((b) => alphabet[parseInt(b.padEnd(5, '0'), 2)]).join('');
}

function otpauthUri({ secret, issuer, account }) {
  const name = encodeURIComponent(issuer);
  return `otpauth://totp/${name}:${encodeURIComponent(account)}?secret=${secret}&issuer=${name}`;
}

const secret = base32Encode(randomBytes(20));
const uri = otpauthUri({ secret, issuer: 'Example App', account: 'user@example.com' });
const svg = await QRCode.toString(uri, { type: 'svg' });
```

Put `svg` straight into the setup page. An SVG stays sharp at any size, and no image file with a secret in it is left on a disk.

## Make the QR code in Python

`pyotp` writes the address and `segno` draws it:

```python
import pyotp
import segno

secret = pyotp.random_base32()  # 32 characters, 20 bytes
uri = pyotp.TOTP(secret).provisioning_uri(name="user@example.com", issuer_name="Example App")
svg = segno.make(uri).svg_inline(scale=6)
```

## Show it on the setup page

1. Make the secret and store it as pending. Two-factor is not on yet.
2. Show the QR code, and the secret as text in groups of four for people who can't scan.
3. On a phone, also offer the address as a link. Scanning your own screen is awkward, and an `otpauth://` link opens an authenticator app if one is installed.
4. Ask for the current code and check it against the pending secret.
5. If it is right, switch two-factor on and show the backup codes. If not, keep the pending secret and let them try again.

Step 4 matters most. Without it, a failed scan locks people out of their own account. How to check the code is in [how TOTP two-factor authentication works](/blog/two-factor-authentication-guide).

## Common mistakes

| What you see | Cause | Fix |
|--------------|-------|-----|
| The app shows `Example+App` | Spaces were written as `+`, which `URLSearchParams` does | Use `encodeURIComponent`, which writes `%20` |
| It scans, but every code is wrong | The server uses the Base32 text itself as the key | Decode the Base32 back to bytes before you compute the code |
| It scans, but every code is wrong in some apps only | The app ignores `algorithm`, `digits` or `period` | Use the defaults |
| A new account replaces an older one | The label holds only an email address | Put the service name in the label too |
| The camera doesn't react | White squares on black, or no margin | Dark on white with a margin of 4 squares, also in dark mode |
| Nothing works after a page reload | Each visit makes a new secret, but the person scanned the first | Keep one pending secret until it is confirmed |

The fourth one is real: people have reported that Microsoft Authenticator goes by the label alone and overwrites an account with the same one.

Dark mode is easy to miss. `qrcode` paints a white background, but the inline SVG from `segno` is transparent, so on a dark page it turns into black on black. Give the code a white box of its own. Both libraries add the margin by themselves.

## Keep the picture small

Every extra character makes the squares smaller. The address above fits in a grid of 41 by 41 squares. Adding `&algorithm=SHA1&digits=6&period=30`, which only repeats the defaults, takes it to 49 by 49. Short service names help too. Skip the logo in the middle, because it covers part of the data.

## Test it before you ship

1. Copy the address your code makes and paste it into the [2FA Generator](/two-factor-auth). It fills in the service, account and settings. Look for a `+` in the names of the address too, since some readers hide that mistake.
2. Compare the code it shows with the one your server works out.
3. Scan the QR code from a real screen with two different apps, once in light and once in dark mode.
4. Try a service name with a space and an account with a `+` in it, such as `user+test@example.com`.

Use a test secret for this, never one from a real account.

## Don't send the address anywhere

Whoever has the address can make the codes. Draw the picture on your own server or in the browser, not through an image service that takes the text in its web address. Keep it out of logs and analytics. The guide on [where to keep TOTP secrets and QR codes](/blog/totp-secrets-qr-codes-safety-guide) has the full list.
