---
title: Content-Security-Policy examples to copy and adapt
seoTitle: "Content-Security-Policy Examples: React, Next.js, Fonts"
description: Working CSP headers for a React or Vite site, Next.js, Google Fonts, Google Analytics, Stripe and YouTube, plus what to change when something is blocked.
tool: security-headers-checker
date: 2026-12-25
updated: 2026-12-25
related: security-headers-web-applications, browser-security-tools-honestly-explained
---
Start with a policy that allows only your own site, then add one source for each thing that breaks. The examples below are starting points for common setups. Send them as `Content-Security-Policy-Report-Only` first, so nothing is blocked while you test. The guide on [HTTP security headers](/blog/security-headers-web-applications) explains that rollout step by step.

Each policy is split over several lines here so it can be read. Send it as one line.

## Which kind you need

| Your site | How to allow scripts |
|-----------|----------------------|
| Built files on a static host, such as Vite or Astro | `'self'`, plus a hash for each inline script |
| Pages made on a server for every request | A nonce, a new random value per request |
| Scripts that load other scripts, such as a tag manager | A nonce with `'strict-dynamic'` |

## React, Vite and other static sites

```text
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data:; connect-src 'self' https://api.example.com;
object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

- `connect-src` is for `fetch` and WebSockets. Put your API there, or remove the address if it is on the same domain.
- `img-src data:` is needed because Vite turns small images into `data:` addresses. For small fonts, add `font-src 'self' data:` too. Never add `data:` to `script-src`.
- `style-src 'unsafe-inline'` covers `style="…"` in finished HTML. A React app that only runs in the browser may work without it, because React sets styles through JavaScript, and that is allowed.

A small inline script, such as one that sets dark mode before the page shows, needs its hash:

```bash
printf '%s' "console.log('hello')" | openssl dgst -sha256 -binary | openssl base64
```

Put the result in the policy as `script-src 'self' 'sha256-…'`. The hash covers every character between the script tags, spaces and line breaks included. The browser console also prints the hash it expected when it blocks a script.

This site is set up that way: static files, one theme script with a hash, and no other source.

## Next.js

Next.js puts inline scripts in every page, so `script-src 'self'` alone breaks it. The strict way is a nonce, set in `proxy.js` (called `middleware.js` before Next.js 16):

```javascript
import { NextResponse } from 'next/server';

export function proxy(request) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const dev = process.env.NODE_ENV === 'development';
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');

  // Next.js reads the nonce from the request header and adds it to its scripts.
  const headers = new Headers(request.headers);
  headers.set('Content-Security-Policy', csp);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  matcher: '/((?!api|_next/static|_next/image|favicon.ico).*)',
};
```

**The catch:** a nonce works only on pages that are rendered for each request. A static page is built before the nonce exists, so its scripts carry none and all of them are blocked. Add `await connection()` from `next/server` to such a page, or keep it static and use a weaker policy with `script-src 'self' 'unsafe-inline'`.

Next.js also has an experimental `sri` setting that adds checksums to script files. In our test with version 16.5, static pages still held inline scripts, and `script-src 'self'` blocks those. Try it on your own build before you count on it.

## Add these for common services

Add each source to the directive if you already have it. A directive that appears twice counts only once, and the browser ignores the second.

| Service | Add to your policy |
|---------|--------------------|
| Google Fonts | `style-src https://fonts.googleapis.com` and `font-src https://fonts.gstatic.com` |
| Google Analytics 4 | `script-src https://www.googletagmanager.com`, `img-src https://www.googletagmanager.com https://*.google-analytics.com`, `connect-src https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com` |
| Stripe.js | `script-src https://js.stripe.com https://*.js.stripe.com`, `frame-src https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com`, `connect-src https://api.stripe.com` |
| YouTube video | `frame-src https://www.youtube-nocookie.com`, with the same domain in the embed code |

The Google and Stripe lists come from their own documentation in December 2026. Both companies change them from time to time, and extras such as ad features or Stripe's address field need more. The usual Analytics snippet also has an inline part, which needs a nonce or a hash.

You can drop the first row by putting the font files on your own site. The `@fontsource` packages make that one import.

## When something is blocked

Open the browser console. The message names the directive that blocked it.

| Blocked | What to do |
|---------|------------|
| An inline script | Move it to a file, or add a nonce or hash |
| `onclick="…"` in the HTML | Use `addEventListener` in a script file. A nonce doesn't help here |
| `style="…"` in the HTML | Use a class, or allow `'unsafe-inline'` in `style-src` |
| A `fetch` or WebSocket call | Add its address to `connect-src` |
| An embedded page | Add its address to `frame-src` |
| `eval` | Replace the library. In development only, React needs `'unsafe-eval'` for its error messages |

## Mistakes that are hard to spot

- **Two policies at once.** If the host and the app each send a CSP, both apply, and a source has to be allowed by both.
- **Missing pieces.** `default-src` doesn't cover `base-uri`, `form-action` or `frame-ancestors`. Set those yourself.
- **A policy in a `<meta>` tag.** It ignores `frame-ancestors` and can't be report-only. Use a real header where you can.
- **`'unsafe-inline'` next to a nonce or hash.** Browsers then ignore `'unsafe-inline'`. Adding one hash can break inline scripts that worked before.
- **Addresses next to `'strict-dynamic'`.** The browser ignores them, and `'self'` as well. Only scripts with the nonce, and the ones they load, will run.
- **A whole CDN in `script-src`.** On a public CDN anyone can publish a file, so an attacker can load a script from there too.

## Check the result

Fetch the headers with `curl -sI` and paste them into the [Security Headers Checker](/security-headers-checker). It tells you if a wildcard, `'unsafe-inline'` or a missing `base-uri` undoes the protection. Then click through sign-in, payment and error pages with the console open. If it stays quiet, rename the header to `Content-Security-Policy`.
