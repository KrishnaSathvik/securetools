/**
 * Single source of truth for the six tools: routes, page titles, copy shown on
 * the page, questions and the guides that belong to each tool. The home page,
 * structured data, the sitemap and llms.txt are all built from this list.
 */

export interface Faq {
  question: string;
  answer: string;
}

export interface GuideLink {
  slug: string;
  title: string;
}

export interface ToolConfig {
  slug: string;
  path: string;
  name: string;
  /** H1 of the tool page, when it says more than the name. */
  heading?: string;
  /** One line under the name on the home page and the H1 on the tool page. */
  summary: string;
  seoTitle: string;
  seoDescription: string;
  /** Always-visible reference text below the tool. */
  details: { heading: string; items: { term: string; text: string }[] };
  faqs: Faq[];
  guides: GuideLink[];
}

export const TOOLS: ToolConfig[] = [
  {
    slug: 'two-factor-auth',
    path: '/two-factor-auth',
    name: '2FA Generator',
    heading: '2FA Generator: TOTP codes and QR codes',
    summary: 'Turn a secret key into live TOTP codes and a QR code for any authenticator app.',
    seoTitle: '2FA Generator: TOTP Codes, Secret Keys and QR Codes Online',
    seoDescription:
      'Paste a 2FA secret key to get its current TOTP code, or make a new secret with a QR code for Google Authenticator, Authy and other apps. Runs in your browser.',
    details: {
      heading: 'What each part does',
      items: [
        {
          term: 'Secret key',
          text: 'The Base32 text a service shows under “can’t scan the code?”. Spaces and lower case are fine. You can also paste a whole otpauth:// address, and the service name, account and settings are filled in for you.',
        },
        {
          term: 'Current code',
          text: 'Worked out from the secret and the clock, as described in RFC 6238. Any authenticator app with the same secret shows the same digits at the same moment.',
        },
        {
          term: 'QR code',
          text: 'Holds the otpauth:// address with the secret inside. Scan it with Google Authenticator, Microsoft Authenticator, Authy, 1Password or Bitwarden to add the account.',
        },
        {
          term: 'Digits, seconds and hash',
          text: 'Nearly every service uses 6 digits, 30 seconds and SHA-1. Change these only when your own server is set up differently, because several apps ignore them.',
        },
        {
          term: 'New secret',
          text: 'Makes 20 random bytes with your browser’s cryptographic random generator and writes them as 32 Base32 characters. That is the length RFC 4226 recommends.',
        },
        {
          term: 'Backup codes',
          text: 'Sample single-use codes for testing a sign-in flow you are building. Store only a hash of each code on your server and cross it off once it has been used.',
        },
      ],
    },
    faqs: [
      {
        question: 'How do I get a 2FA code from a secret key?',
        answer:
          'Paste the key into the first box. The current code appears right away and changes every 30 seconds. The same key in an authenticator app gives the same code.',
      },
      {
        question: 'Why is my TOTP code not accepted?',
        answer:
          'The usual cause is a clock that is off by more than 30 seconds. Set your device to automatic time. After that, check that the secret was copied in full and that the digits, seconds and hash match the server.',
      },
      {
        question: 'How do I make a QR code from a TOTP secret?',
        answer:
          'Paste the secret, then fill in the service name and account. The QR code updates as you type, and an authenticator app can scan it straight from the screen.',
      },
      {
        question: 'Can I use this in place of an authenticator app?',
        answer:
          'It works for testing and for a one-off code, but nothing is saved here. For accounts you care about, keep the secret in an authenticator app or password manager, so it isn’t pasted into a web page every day.',
      },
      {
        question: 'Is my secret key sent anywhere?',
        answer:
          'No. The code and the QR image are made by the page itself, and the key is gone when you close the tab. Anyone who gets the key can make your codes, so don’t paste it on a shared computer.',
      },
    ],
    guides: [
      { slug: 'two-factor-authentication-guide', title: 'How TOTP two-factor authentication works, with code' },
      { slug: 'totp-qr-code-otpauth-uri', title: 'How to make a TOTP QR code for your own app' },
      { slug: 'totp-secrets-qr-codes-safety-guide', title: 'Where to keep TOTP secrets, QR codes and backup codes' },
    ],
  },
  {
    slug: 'password-generator',
    path: '/password-generator',
    name: 'Password Generator',
    summary: 'Make random passwords and passphrases, and see how long they would take to crack.',
    seoTitle: 'Password and Passphrase Generator With Entropy and Crack Time',
    seoDescription:
      'Generate random passwords of 4 to 128 characters or Diceware passphrases from the EFF word list. See the entropy and crack time. Made in your browser.',
    details: {
      heading: 'How passwords are made',
      items: [
        {
          term: 'Random characters',
          text: 'Each character is picked with the same chance from the sets you tick, and every set is used at least once. The default of 20 characters is far beyond what can be guessed. Go longer only if a policy asks for it.',
        },
        {
          term: 'Passphrase',
          text: 'Words picked at random from the 7,776 words of the EFF large word list (eff.org/dice, CC BY 3.0). Each word adds 12.9 bits. Six words are easier to type than 12 random characters and about as hard to guess.',
        },
        {
          term: 'Words, digits and symbol',
          text: 'Three random words, two digits and a symbol, such as tulipCopperZebra42! It meets most “must contain” rules and can be remembered, at about 48 bits. Don’t use it for a password manager or an email account.',
        },
        {
          term: 'Look-alikes and brackets',
          text: 'Skipping characters such as l, 1 and I helps when someone has to read the password aloud or type it from paper. Skipping brackets, quotes and slashes helps in config files and shell scripts.',
        },
        {
          term: 'Time to crack',
          text: 'The average time to guess the password from a stolen database. “Fast hash” assumes 100 billion guesses a second, about one top graphics card against MD5. “Slow hash” assumes 100,000 a second, about the same card against a light bcrypt setting.',
        },
        {
          term: 'Randomness',
          text: 'Comes from crypto.getRandomValues, the browser’s cryptographic generator, with the leftover bias removed. Math.random is never used. Nothing is saved, so copy the password before you leave.',
        },
      ],
    },
    faqs: [
      {
        question: 'How long should a password be?',
        answer:
          'Sixteen random characters or six random words are enough for any account. If the site stores passwords well, even 12 random characters are out of reach. A password you made up yourself needs to be much longer to be as strong.',
      },
      {
        question: 'Are passphrases as safe as random passwords?',
        answer:
          'Yes, if the words are picked at random. Six words from a list of 7,776 give 78 bits, about the same as 12 random characters. A sentence, quote or lyric is much weaker, because guessing tools know those.',
      },
      {
        question: 'Does the site keep the passwords it makes?',
        answer:
          'No. They are made on your device, they are not sent anywhere, and this page no longer keeps a history. Save the password in a password manager.',
      },
      {
        question: 'Do I need symbols in a password?',
        answer:
          'Only when a site insists. Length counts for more. Each random character adds about 6.5 bits with symbols and 6 bits without, so one or two extra letters make up for leaving them out.',
      },
    ],
    guides: [
      { slug: 'password-security-guide', title: 'How to make and store passwords that hold up' },
      { slug: 'diceware-passphrase-guide', title: 'Diceware passphrases: how to make one and how many words you need' },
      { slug: 'browser-security-tools-honestly-explained', title: 'Is it safe to use security tools in a browser?' },
    ],
  },
  {
    slug: 'password-strength-analyzer',
    path: '/password-strength-analyzer',
    name: 'Password Strength Checker',
    summary: 'Find out how guessable a password is, and why. It looks for words, years and patterns.',
    seoTitle: 'Password Strength Checker: Entropy, Patterns and Crack Time',
    seoDescription:
      'Check how strong a password is without sending it anywhere. Finds common passwords, words, years and keyboard patterns, then estimates entropy and crack time.',
    details: {
      heading: 'How the rating works',
      items: [
        {
          term: 'It guesses like an attacker',
          text: 'The password is cut into the pieces a guessing tool would try: common passwords, words, years, runs such as 123, and repeated characters. The cost of guessing each piece is added up.',
        },
        {
          term: 'Entropy',
          text: 'The result in bits. Each extra bit doubles the number of guesses. Under 25 is very weak, under 40 weak, under 60 fair, under 75 good, and anything above is strong.',
        },
        {
          term: 'If every character were random',
          text: 'What a simple length-and-symbols checker would report. “Summer2024!” gets 72 bits that way, and about 24 once the word and the year are taken into account.',
        },
        {
          term: 'Swapped letters',
          text: 'P@ssw0rd is read as password. Swaps like these are built into every guessing tool, so they add about one bit each.',
        },
        {
          term: 'Passphrases',
          text: 'Three or more words with spaces or dashes between them are rated by word, at 12.9 bits each. That is right only if the words were picked at random.',
        },
        {
          term: 'What it can’t know',
          text: 'Whether the password has leaked, or whether you use it elsewhere. A strong password in a leaked database is worthless, however long it is.',
        },
      ],
    },
    faqs: [
      {
        question: 'Is it safe to type my password here?',
        answer:
          'The check runs on your device and nothing is sent or saved. Still, test a password that is built the same way and not the real one. That habit protects you on sites that are less careful.',
      },
      {
        question: 'Does this check if my password was leaked?',
        answer:
          'No. For that, use Have I Been Pwned, or the check in your browser’s or manager’s password settings. They compare against databases of leaked passwords without sending yours in full.',
      },
      {
        question: 'Why is a long password with symbols rated weak?',
        answer:
          'Because it is made of parts that are easy to guess. A word, a year and an exclamation mark make up one of the first patterns a guessing tool tries, whatever the length.',
      },
      {
        question: 'How accurate is the crack time?',
        answer:
          'Treat it as a comparison between passwords. The real time depends on how the site stores passwords and on the attacker’s hardware, which is why two speeds are shown.',
      },
    ],
    guides: [
      { slug: 'password-strength-analysis-without-breach-database', title: 'What a password strength checker can and can’t tell you' },
    ],
  },
  {
    slug: 'text-encryptor',
    path: '/text-encryptor',
    name: 'Text Encryptor',
    summary: 'Encrypt text with a passphrase, or convert it to and from Base64, URL encoding and ROT13.',
    seoTitle: 'Encrypt and Decrypt Text Online With AES-256-GCM',
    seoDescription:
      'Encrypt text with a passphrase using AES-256-GCM and decrypt it again, all in your browser. Also encodes and decodes Base64, URL encoding and ROT13.',
    details: {
      heading: 'What each method does',
      items: [
        {
          term: 'AES-256-GCM',
          text: 'Real encryption. Without the passphrase the result can’t be read, and if a single character of it changes, decryption fails and doesn’t return wrong text.',
        },
        {
          term: 'From passphrase to key',
          text: 'PBKDF2 with SHA-256 and 600,000 rounds, which OWASP recommends, and a new random salt every time. The delay it causes is what slows down someone guessing passphrases.',
        },
        {
          term: 'Output format',
          text: '“ST2.” followed by Base64 of a 16-byte salt, a 12-byte IV, and the ciphertext with its 16-byte tag. That is enough to decrypt it with any crypto library. Text encrypted here before December 2026 has no prefix and still opens.',
        },
        {
          term: 'Base64',
          text: 'Writes any text with 64 plain characters, for places that only accept those. Emoji and accents work. Decoding also takes the URL-safe form used in JWTs.',
        },
        {
          term: 'URL encoding',
          text: 'Replaces spaces, &, = and other special characters with % codes, so a value can go in a query string. The same as encodeURIComponent in JavaScript.',
        },
        {
          term: 'ROT13',
          text: 'Moves each letter 13 places. Applying it twice gives the original. Good for spoilers and useless for secrets.',
        },
      ],
    },
    faqs: [
      {
        question: 'How do I send someone an encrypted message?',
        answer:
          'Encrypt the text here and send the result by mail or chat. Give them the passphrase another way, such as in a call. They paste the result here, choose Decrypt and enter the passphrase.',
      },
      {
        question: 'Can you recover my text if I forget the passphrase?',
        answer:
          'No. The passphrase never leaves your device and there is no back door. Keep it in a password manager if you need the text later.',
      },
      {
        question: 'Is Base64 encryption?',
        answer:
          'No. It has no key, so anyone can decode it in a second. The same goes for URL encoding and ROT13. Only AES-256-GCM on this page keeps text secret.',
      },
      {
        question: 'How strong does the passphrase have to be?',
        answer:
          'The encryption is only as strong as the passphrase, because someone with the encrypted text can try guesses without limit. Use six random words or 16 random characters from the password generator.',
      },
    ],
    guides: [
      { slug: 'understanding-encryption', title: 'Encryption, encoding and hashing: which one do you need?' },
      { slug: 'what-securetools-text-encryptor-does', title: 'Encrypt text with AES-GCM in JavaScript, step by step' },
    ],
  },
  {
    slug: 'security-headers-checker',
    path: '/security-headers-checker',
    name: 'Security Headers Checker',
    summary: 'Paste a site’s response headers to see which security headers are missing or weak.',
    seoTitle: 'Security Headers Checker: Test CSP, HSTS and Cookie Flags',
    seoDescription:
      'Paste HTTP response headers from curl or dev tools and see what is wrong with your CSP, HSTS, X-Frame-Options and cookies, with header lines to copy.',
    details: {
      heading: 'What is checked',
      items: [
        {
          term: 'Content-Security-Policy',
          text: 'Whether scripts are limited at all, and whether \'unsafe-inline\', \'unsafe-eval\' or a wildcard undoes the limit. A nonce or hash next to \'unsafe-inline\' is fine, because browsers then ignore the weaker one.',
        },
        {
          term: 'Strict-Transport-Security',
          text: 'Whether max-age is there and long enough. Under six months is marked as short. The preload flag is checked against the rules of the browser preload list.',
        },
        {
          term: 'X-Frame-Options and frame-ancestors',
          text: 'Whether other sites can load your page in a hidden frame. frame-ancestors in a CSP counts, since browsers use it first.',
        },
        {
          term: 'X-Content-Type-Options and Referrer-Policy',
          text: 'Whether browsers may guess file types, and how much of your page address other sites get to see.',
        },
        {
          term: 'Cookies',
          text: 'Whether each Set-Cookie line has Secure, HttpOnly and SameSite. The cookie’s value is left out of the results.',
        },
        {
          term: 'Headers to remove',
          text: 'Server version numbers, X-Powered-By and the old X-XSS-Protection filter.',
        },
      ],
    },
    faqs: [
      {
        question: 'Why can’t I just enter an address?',
        answer:
          'A web page isn’t allowed to read the headers of another site. Checkers that take an address send it to their own server, which makes the request for you. Here you run one curl command yourself, so it also works for localhost, staging and pages behind a login.',
      },
      {
        question: 'How do I see response headers without curl?',
        answer:
          'Open dev tools, go to the Network tab, reload, and click the first request. Copy the Response Headers part and paste it here.',
      },
      {
        question: 'Which security header should I add first?',
        answer:
          'X-Content-Type-Options and X-Frame-Options are one line each and rarely break anything. Then add Strict-Transport-Security. Content-Security-Policy does the most and takes the most work, so start it in report-only mode.',
      },
      {
        question: 'Are all the headers here required?',
        answer:
          'No. Items marked optional are extra protection that browsers partly give you already. Good headers also don’t fix a hole in the application itself. They limit what someone can do with it.',
      },
    ],
    guides: [
      { slug: 'security-headers-web-applications', title: 'HTTP security headers: what to set and in what order' },
      { slug: 'content-security-policy-examples', title: 'Content-Security-Policy examples to copy and adapt' },
    ],
  },
  {
    slug: 'random-data-generator',
    path: '/random-data-generator',
    name: 'Random Data Generator',
    summary: 'Make random strings, tokens, UUIDs, bytes and numbers, up to 1,000 at a time.',
    seoTitle: 'Random String, Token and UUID Generator (Up to 1,000 at Once)',
    seoDescription:
      'Generate random strings, API tokens, UUID v4, hex or Base64 bytes and numbers with your browser’s cryptographic random generator. Copy or download the list.',
    details: {
      heading: 'What each type gives you',
      items: [
        {
          term: 'String',
          text: 'Characters picked with equal chance from the sets you tick, or only from the ones you type yourself. Letters and digits give just under 6 bits per character, so 22 or more are plenty for a token.',
        },
        {
          term: 'UUID',
          text: 'Version 4, with 122 random bits. Made for identifiers. Don’t use one as a password or session token, because some software treats UUIDs as public.',
        },
        {
          term: 'Bytes',
          text: 'Raw random bytes as hex, Base64 or URL-safe Base64. 32 bytes is the size of an AES-256 key and a good default for signing secrets. The same as openssl rand -hex 32.',
        },
        {
          term: 'Whole number',
          text: 'Any range up to 4.3 billion values, both ends included. Every number has exactly the same chance. The simple “random % n” method can’t promise that.',
        },
        {
          term: 'Decimal',
          text: 'Evenly spread between the two ends and rounded to the places you choose, for test data such as prices and coordinates.',
        },
        {
          term: 'Where the randomness comes from',
          text: 'crypto.getRandomValues, which draws on your operating system’s generator. The values are made on your device and aren’t sent or saved.',
        },
      ],
    },
    faqs: [
      {
        question: 'Can I use these values as API keys?',
        answer:
          'The randomness is strong enough. The weak point is copying a live secret through a browser and clipboard. For production, create the key inside your secret manager or on the server, and use this page for development and test data.',
      },
      {
        question: 'How long should a random token be?',
        answer:
          'Use at least 128 bits: 16 bytes, 32 hex characters, or 22 letters and digits. 32 bytes is a common choice for keys that live for years.',
      },
      {
        question: 'Can two UUIDs be the same?',
        answer:
          'In theory. You would need to make about 2.7 quintillion of them before the chance of one repeat reaches 50 percent.',
      },
      {
        question: 'Why not use Math.random?',
        answer:
          'It is made for speed. After a few outputs, the rest can be worked out. Use crypto.getRandomValues or crypto.randomUUID in the browser for anything that has to stay secret.',
      },
    ],
    guides: [{ slug: 'generate-api-keys-and-random-tokens-browser', title: 'How to generate, store and replace API keys' }],
  },
];

export const getTool = (slug: string): ToolConfig => {
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
};

const ALL_GUIDES: GuideLink[] = TOOLS.flatMap((tool) => tool.guides);

export const GUIDE_COUNT = ALL_GUIDES.length;

/** The guides shown on the home page. The guides page lists all of them. */
export const HOME_GUIDES = [
  { slug: 'two-factor-authentication-guide', summary: 'From secret key to six digits, and how to check codes on a server.' },
  { slug: 'password-security-guide', summary: 'How long is long enough, and how to hash the ones you store.' },
  { slug: 'security-headers-web-applications', summary: 'Safe starting values for nginx, Vercel and Express.' },
  { slug: 'generate-api-keys-and-random-tokens-browser', summary: 'Code to make one, and what to do when a key leaks.' },
].map((pick) => {
  const guide = ALL_GUIDES.find((g) => g.slug === pick.slug);
  if (!guide) throw new Error(`Unknown home page guide "${pick.slug}"`);
  return { ...guide, summary: pick.summary };
});
