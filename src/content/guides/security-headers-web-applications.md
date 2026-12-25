---
title: "HTTP security headers: what to set and in what order"
seoTitle: "HTTP Security Headers: What to Set, in What Order"
description: Which security headers stop which attacks, safe starting values for nginx, Vercel and Express, how to roll out a CSP, and a check you can run in CI.
tool: security-headers-checker
date: 2025-09-07
updated: 2026-12-25
related: content-security-policy-examples, browser-security-tools-honestly-explained
---
Security headers are instructions a server sends with each page. They tell the browser to refuse things your site never needs, such as being loaded in a frame or running scripts from a stranger. Two of them take a minute, one takes some testing, and one is a small project.

To see where you stand, run this and paste the result into the [Security Headers Checker](/security-headers-checker):

```bash
curl -sIL https://example.com
```

## The order to add them

| Step | Header | Starting value | Can it break something? |
|------|--------|----------------|-------------------------|
| 1 | `X-Content-Type-Options` | `nosniff` | Rarely |
| 1 | `X-Frame-Options` | `DENY` | Only if your page is meant to be embedded |
| 1 | `Referrer-Policy` | `strict-origin-when-cross-origin` | No |
| 2 | `Strict-Transport-Security` | `max-age=86400`, later a year | Yes, if a page doesn't work over HTTPS |
| 3 | `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Only if you use those |
| 4 | `Content-Security-Policy` | Report-only first | Yes, almost always at first |

## Which attack each one stops

### Cross-site scripting

An attacker gets their own script into your page, for example through a comment that is shown without escaping. It then acts as the signed-in user.

The fix is in your code: escape everything you output, let your framework do it, and avoid `innerHTML` and `dangerouslySetInnerHTML` with text from users. A Content-Security-Policy is the second line. If something slips through, the browser refuses to run it. Cookies with `HttpOnly` also stay out of a script's reach.

### Clickjacking

Your page is loaded in an invisible frame on top of a harmless one, and the visitor clicks a button they can't see. `X-Frame-Options: DENY` or `frame-ancestors 'none'` in the CSP ends that.

### Requests from another site

A form on another site posts to yours, and the browser adds the user's cookies. This is cross-site request forgery. Set `SameSite=Lax` on session cookies, use the CSRF token of your framework, and never change data in response to a GET request.

### Intercepted connections

On an open network, the first plain HTTP request can be redirected to a fake site. After one visit over HTTPS, `Strict-Transport-Security` makes the browser use HTTPS without asking.

### What headers don't do

They don't stop SQL injection, broken access checks or outdated packages. Use parameterized queries, check permissions on the server for every request, and let a dependency scanner run in CI.

## Rolling out a Content-Security-Policy

1. Send it as `Content-Security-Policy-Report-Only`. Nothing is blocked, and violations show up in the browser console.
2. Start with this, sent as one line, and add the sources you really use:

```text
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
```

3. Move inline scripts into files, or allow each one with a nonce or a hash. Don't add `'unsafe-inline'` to `script-src`. It switches off the part that matters.
4. Click through the whole site, including sign-in, payment and error pages.
5. When the console stays quiet, rename the header to `Content-Security-Policy`.

`style-src 'unsafe-inline'` is a common compromise. Inline styles can do some harm, but far less than scripts.

For React, Next.js, Google Fonts, Analytics, Stripe and YouTube, copy from the [Content-Security-Policy examples](/blog/content-security-policy-examples).

## Strict-Transport-Security in steps

Browsers remember this header, so a mistake stays with your visitors for as long as `max-age` says. Go from a day to a month to a year. Add `includeSubDomains` once you know that every subdomain has HTTPS, including old ones. Add `preload` only if you are sure, because leaving the preload list takes months.

## Where to set them

**nginx**

```nginx
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Strict-Transport-Security "max-age=86400" always;
```

Raise `max-age` later, as described above. An `add_header` inside a `location` block drops all the ones set outside it, which is a common reason for headers that are missing on some pages. From nginx 1.29.3 on, `add_header_inherit merge;` keeps both.

**Vercel**, in `vercel.json`

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" }
      ]
    }
  ]
}
```

**Express**

```javascript
import helmet from 'helmet';

// Helmet's default is a year for all subdomains, so start lower.
app.use(helmet({
  strictTransportSecurity: { maxAge: 86400, includeSubDomains: false },
}));
```

Helmet also sends a CSP that blocks inline scripts. Test it before you deploy.

## Headers to remove

- `X-Powered-By`, and version numbers in `Server`. They help nobody but an attacker.
- `X-XSS-Protection`. Browsers removed the filter it controlled.
- `Expect-CT` and `Public-Key-Pins`. Both are obsolete.

## Checking them in CI

Headers get lost when someone edits a config. This script fails the build if one goes missing:

```bash
#!/usr/bin/env bash
set -euo pipefail
headers=$(curl -sI "${1:?Usage: check-headers.sh https://staging.example.com}")
for name in content-security-policy strict-transport-security x-content-type-options x-frame-options; do
  grep -qi "^$name:" <<<"$headers" || { echo "Missing: $name"; exit 1; }
done
echo "All headers present"
```

Run it against staging, and also against one error page. Many servers leave their headers off a 404.
