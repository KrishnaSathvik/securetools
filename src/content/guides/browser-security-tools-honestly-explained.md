---
title: Is it safe to use security tools in a browser?
seoTitle: "Are Online Password and Encryption Tools Safe to Use?"
description: How to tell whether an online tool sends your input to a server, what can still go wrong when it doesn't, and what never to paste into a website.
tool: password-generator
date: 2026-06-24
updated: 2026-12-25
related: password-security-guide, what-securetools-text-encryptor-does
---
It depends on whether the page does the work itself or sends your input to a server, and on what you paste into it. You can check the first one in a minute. The second is up to you.

## Check whether a tool sends your input

1. Open the page, then open dev tools with F12 and go to the Network tab.
2. Clear the list and tick "Preserve log".
3. Use the tool with made-up input.
4. Look at what appears. A tool that works locally shows nothing, or only its own scripts and images. Search the requests for the text you typed.

There is an even simpler test. Load the page, switch off your network connection and use the tool. If it still works, the work is done on your device.

Every tool on this site passes both. The page counts visits without cookies and records which page was opened, and nothing you type is part of that.

## What can still go wrong

A page that sends nothing can still be a risk:

- **It can change.** You loaded an honest version today. Tomorrow the site may be sold or hacked. You can't audit it at every visit.
- **Other scripts on the page.** Ads, chat widgets and analytics from other companies run with the same access as the tool.
- **Browser extensions.** Many of them can read every page you open.
- **Your clipboard and history.** Copied text can be read by other programs, and may sync to your other devices.
- **Shared computers.** Anything left on the screen or in a download folder stays there.

## What to paste and what not to

| Input | In a web tool |
|-------|---------------|
| Test data, examples, your own dev secrets | Fine |
| A new random password you copy into a manager | Fine on your own computer |
| The headers of your site | Fine. Take out session cookies first |
| A password you use today | Better not. Test a similar one |
| The 2FA secret of your email account | No. Keep it in an app |
| Production API keys, private keys, customer data | No, whatever the site promises |

## Offline alternatives

For anything in the last two rows, use something already on your computer:

```bash
openssl rand -hex 32                 # random token
openssl rand -base64 24              # random password
curl -sI https://example.com         # response headers
oathtool --totp -b JBSWY3DPEHPK3PXP  # TOTP code
```

A password manager covers passwords and 2FA codes, and `age` encrypts files.

## If you build tools like these

People can't see what your page does, so make it easy to check.

- **Work in the browser** when you can. Data you never receive can't leak, and you don't have to explain what you do with it.
- **Collect less.** Decide what each number is for before you record it. A page count rarely needs a cookie, and an event such as "password generated, 14 characters" should not exist.
- **Keep it short.** Delete logs on a schedule. Data you no longer hold can't be stolen or demanded.
- **Leave out third-party scripts** on any page that handles secrets.
- **Send a strict Content-Security-Policy.** It limits where the page can send data, and visitors can read it. The [Security Headers Checker](/security-headers-checker) shows whether yours has gaps.

If you handle personal data of people in the EU, collecting only what you need is also a legal duty under the GDPR.
