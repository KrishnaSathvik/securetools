---
title: How to generate, store and replace API keys
seoTitle: "How to Generate API Keys Securely, Store Them and Rotate Them"
description: How long an API key should be, code to generate one, why to store only its hash, how to replace keys without downtime, and what to do when one leaks.
tool: random-data-generator
date: 2026-06-24
updated: 2026-12-25
related: understanding-encryption, security-headers-web-applications
---
An API key is a password that a program uses. It has to be impossible to guess, easy to recognize when it leaks, and quick to replace. The first part takes one line of code. Most of the trouble comes from the other two.

## How long and from where

Use 32 random bytes from a cryptographic generator. That is 256 bits, far more than anyone can guess, in a string short enough to paste.

| Format | 32 bytes look like | Length |
|--------|--------------------|--------|
| Hex | `9f86d081884c7d65…` | 64 characters |
| URL-safe Base64 | `n4bQgYhMfWWaL-qg…` | 43 characters |

```bash
openssl rand -hex 32
```

```javascript
// Node.js
import { randomBytes } from 'node:crypto';
const key = randomBytes(32).toString('base64url');
```

```python
import secrets
key = secrets.token_urlsafe(32)
```

For test data and local development, the [Random Data Generator](/random-data-generator) gives you up to 1,000 at once. `Math.random()` and Python's `random` module are not suitable. Someone who sees enough of their output can work out the rest.

A UUID v4 has 122 random bits, which would be enough. But UUIDs are treated as public identifiers and end up in logs and addresses, so use them for IDs only.

## Give the key a prefix

Make keys look like `myapp_live_n4bQgYhM…`. The prefix costs nothing and helps three times:

- People see at once which service and environment a key belongs to.
- Secret scanners can be set up to find it in a repository. If you run a service, GitHub's partner program can look for your prefix in every public one.
- Your server can refuse a test key in production before it looks anything up.

## If you hand out keys

- **Store only a hash.** Show the key once, save its SHA-256 and compare hashes when a request comes in. A slow password hash isn't needed here, because a 256-bit random key can't be guessed.
- **Keep the first characters** in plain text, so the owner can tell their keys apart.
- **Limit what a key can do.** Read-only by default, with an expiry date and only the permissions it needs.
- **Check permissions on every request.** A valid key proves who is calling and not that they may see this record.
- **Take keys from a header.** Addresses end up in logs, browser history and referrers.
- **Limit requests per key**, so that one leaked key or one bug can't take the service down.

Keys suit programs that talk to each other. For people, use a sign-in with short-lived tokens, through OAuth or OpenID Connect.

## If you use keys

- Never commit them. Put them in an environment variable or a secret manager, such as AWS Secrets Manager, Google Secret Manager, Azure Key Vault or HashiCorp Vault.
- Add `.env` to `.gitignore` before the first commit, and share a `.env.example` with empty values.
- Never ship a secret key in a web page or mobile app. Anyone can read it there. Send the request through your own server.
- Use a separate key for each environment and each service. Then you know which one leaked, and replacing it breaks only one thing.
- Keep `Authorization` headers out of your logs.

## Replacing a key without downtime

1. Create the second key while the first still works. A service that allows only one key at a time can't do this, so check before you need it.
2. Put the new key into your secret manager and deploy.
3. Watch the old key's "last used" date until it stops moving.
4. Delete the old key.

Do this once as a drill. The first time should not be during an incident.

## When a key leaks

Act in this order. Revoking comes first, because public repositories are scanned by bots within minutes.

1. **Revoke the key.** If that would stop your service, replace it first and revoke it right after. Deleting the commit doesn't help, since forks and caches keep it.
2. **Find out what it was used for.** Go through the provider's access log from the moment the key became public. Look for new addresses, unusual hours, exports and newly created keys or users.
3. **Undo what was changed.** An attacker often adds a second key to get back in.
4. **Tell the people affected.** If personal data was read, legal deadlines may apply. Under the GDPR you have 72 hours from noticing to report it to the data protection authority.
5. **Write down what happened** and close the gap, for example with a secret scanner that runs before each commit.

## Noticing it early

Set an alert for the few signals that matter, and leave the rest in the logs:

- a sudden jump in requests or cost for one key
- many `401` or `403` answers for one key or address
- a key used from a country or network it never used before
- a new admin user or a new key

A spending limit with the provider is the cheapest alarm there is. Set one for every paid API.
