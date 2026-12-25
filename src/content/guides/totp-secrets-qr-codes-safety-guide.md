---
title: Where to keep TOTP secrets, QR codes and backup codes
seoTitle: "How to Store TOTP Secrets, 2FA QR Codes and Backup Codes"
description: A TOTP secret or a photo of its QR code is enough to make your 2FA codes. Where to keep both, how to move to a new phone, and what to do after a leak.
tool: two-factor-auth
date: 2026-06-24
updated: 2026-12-25
related: two-factor-authentication-guide, totp-qr-code-otpauth-uri
---
The six digits in your authenticator app expire after 30 seconds. The secret behind them doesn't. Anyone who has the secret, or a picture of the QR code that holds it, can make valid codes until you set up 2FA again.

## Why a screenshot of the QR code is a risk

A 2FA QR code is text in picture form. Scan it with any QR reader and you see something like this:

```text
otpauth://totp/Example:you@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Example
```

A screenshot of it lands in your photo library, syncs to the cloud and shows up on every device signed in to that account. Photo apps also read text and codes in pictures, so it can be found by search.

Scan the code straight from the screen. If you need a copy, save the secret as text in a password manager, where it is encrypted.

## Good and bad places

| Place | Secret or QR code | Backup codes |
|-------|-------------------|--------------|
| Authenticator app with encrypted backup | Good | Not possible |
| Password manager | Good, with one trade-off | Good |
| Paper in a safe or locked drawer | Good | Good |
| Photo library | Bad | Bad |
| Email to yourself, chat, notes app | Bad | Bad |

The trade-off: with the password and the 2FA secret in the same password manager, one break-in gives away both. You are still protected against leaked passwords, which is the most common attack. For your email account and the password manager itself, keep the second factor somewhere else.

## Backup codes

Backup codes let you in when the phone is lost. Each one works once and skips the authenticator app, so treat them like passwords.

- Save them the moment you switch 2FA on. Most services show them only once.
- Keep them away from the phone they replace.
- Write the name of the service and the date next to them.
- Make a new set after you use one. The old set then stops working.

## Moving to a new phone

1. Keep the old phone until everything works on the new one.
2. Use the export or sync function of your authenticator app if it has one.
3. For accounts that don't move, sign in, switch 2FA off and on again, and scan the new code.
4. Test a sign-in to your email and your password manager from the new phone.
5. Erase the old phone.

If you kept the secrets, you can also type each one into the new app by hand.

## If a secret has leaked

1. Sign in and set up 2FA again. This makes a new secret and the leaked one stops working.
2. Change the password if it might have leaked too.
3. Sign out all other sessions. A new secret doesn't end sessions that are already open.
4. Make new backup codes.
5. Check that the recovery email address and phone number are still yours.

## If you build the sign-in page

[Making the QR code itself](/blog/totp-qr-code-otpauth-uri) has its own guide. To keep the secret safe:

- Show the secret once during setup. Don't display it again on the settings page.
- Draw the QR code on your own server or in the browser. A QR service on another site would receive every secret in its access log.
- Keep the `otpauth://` address out of logs, analytics and error reports.
- Send `Cache-Control: no-store` with the setup page.
- Store backup codes as hashes, like passwords, and delete each one when it is used.

## Using a web tool for this

The [2FA Generator](/two-factor-auth) makes codes and QR codes in your browser and sends nothing. It is meant for testing a sign-in flow, checking whether a secret is right, or getting one code when no app is at hand. For everyday use, keep the secret in an app that stores it encrypted. The same goes for any website that offers to make your codes.
