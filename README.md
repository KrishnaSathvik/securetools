# SecureTools

Security tools for developers. Everything runs in the browser, and what you type is not uploaded.

Live at [www.securetools.dev](https://www.securetools.dev).

## Tools

| Tool | What it does |
|------|--------------|
| [2FA Generator](https://www.securetools.dev/two-factor-auth) | TOTP codes and QR codes from a secret key |
| [Password Generator](https://www.securetools.dev/password-generator) | Random passwords and Diceware passphrases |
| [Password Strength Checker](https://www.securetools.dev/password-strength-analyzer) | Entropy with words, years and patterns taken into account |
| [Text Encryptor](https://www.securetools.dev/text-encryptor) | AES-256-GCM with a passphrase, plus Base64, URL encoding and ROT13 |
| [Security Headers Checker](https://www.securetools.dev/security-headers-checker) | Explains pasted HTTP response headers |
| [Random Data Generator](https://www.securetools.dev/random-data-generator) | Strings, tokens, UUIDs, bytes and numbers |

## Development

```bash
npm install
npm run dev        # http://localhost:8080
npm run test:run
npm run lint
npm run build      # writes dist/
```

React 18, TypeScript, Tailwind CSS and Vite.

## How the build works

`npm run build` has three steps: it builds the browser files, builds the same app for Node, and then runs `scripts/prerender.mjs`. That script writes a finished HTML file for every page, plus `404.html`, `sitemap.xml`, `robots.txt` and `llms.txt`. In the browser, React takes over the finished HTML.

Because of this, the first render must not depend on the browser. Read `localStorage`, `window` and random values in event handlers or effects.

## Where things are

| Path | Contents |
|------|----------|
| `src/config/tools.ts` | The six tools: names, page titles, descriptions, reference text, questions. The home page, sitemap and structured data are built from it. |
| `src/content/guides/` | One markdown file per guide. The file name is the address under `/blog/`. |
| `src/lib/security/` | The functions behind the tools, with tests |
| `src/lib/head.ts` | Titles, descriptions, canonical addresses and structured data |
| `src/pages/` | Pages |
| `src/index.css` | Colors for dark and light |
| `vercel.json` | Redirects from removed pages, and headers. The security policy holds a hash of the theme script in `index.html`; the build stops if they differ. |

### Add a guide

1. Create `src/content/guides/my-guide.md` with the same header lines as the others.
2. Add it to `guides` of its tool in `src/config/tools.ts`.
3. Run `npm run test:run`. The tests check that links, titles and descriptions are in order.

When you change a guide, set its `updated` date. For the home and tool pages, change `PAGES_UPDATED` in `src/config/site.ts`.

## Visitor numbers

Page views are counted with [Vercel Web Analytics](https://vercel.com/docs/analytics), which doesn't use cookies. It has to be switched on once in the Vercel project, under Analytics.

## Word list

Passphrases use the [EFF large word list](https://www.eff.org/dice), CC BY 3.0 US.

## Contact

securetoolsdev@gmail.com

## License

Proprietary. All rights reserved. See [LICENSE](LICENSE).
