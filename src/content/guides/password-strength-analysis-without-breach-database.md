---
title: What a password strength checker can and can’t tell you
seoTitle: "How Password Strength Checkers Work, and What They Miss"
description: Why "Summer2024!" passes many strength meters and falls in seconds, how pattern-based checks work, and how to look for leaked passwords safely.
tool: password-strength-analyzer
date: 2026-06-24
updated: 2026-12-25
related: password-security-guide, browser-security-tools-honestly-explained
---
A strength checker can estimate how many guesses a password would take. It can't know whether the password has leaked, and a leaked password is the first thing an attacker tries. So a bad rating is reliable, and a good one only means that nothing obvious was found.

## Why simple meters are wrong

Many sign-up forms count characters and check for a capital, a digit and a symbol. The math behind them assumes that every character was picked at random:

```text
bits = length × log2(number of possible characters)

"Summer2024!"  →  11 × log2(95)  ≈  72 bits
```

That would be a good password. But nobody picks those characters at random. It is a common word, a recent year and the most popular symbol at the end. Counted that way, it has about 24 bits, which is around 17 million guesses. A graphics card makes billions a second.

## How a better check works

The [Password Strength Checker](/password-strength-analyzer) cuts the password into the pieces a guessing tool would use, and adds up what each piece costs:

| Piece | Example | Cost |
|-------|---------|------|
| Common password | `qwerty123` | 12 bits at most for the whole password |
| Common word | `summer` | About 7 bits, plus 1 for a capital |
| Other dictionary word | `tulip` | About 13 bits |
| Year | `2024` | About 8 bits |
| Run | `abcd`, `1234`, `asdf` | A few bits, whatever its length |
| Repeat | `aaaaaa` | A few bits, whatever its length |
| Anything else | `k`, `$` | Up to 6.6 bits per character |

Swaps such as `@` for `a` are turned back first. They add about one bit each.

The well-known library zxcvbn, made at Dropbox, works along the same lines. If you need a check in your own sign-up form, use that or one of its successors.

## Where every estimate falls short

- **Leaks.** `Tr0ub4dor&3` looks solid by any formula. It is also printed in a famous comic, so attackers have it on their lists. Our checker knows this one, but no checker knows them all.
- **Reuse.** The rating can't see that you use the password on nine other sites.
- **You.** A pet's name and a birthday are easy guesses for someone who knows you.
- **Other languages.** Most checkers know English words only.
- **Quotes.** A song line has many words and is still one entry in a list.

The crack time has a second uncertainty: the site. If passwords are stored with a fast hash such as MD5, one card tries over 100 billion a second. With bcrypt it can be under 100,000. The same password is a million times safer on the second site, and you can't tell which kind you signed up for.

## Checking for leaks without giving the password away

Have I Been Pwned keeps a list of leaked passwords and lets you search it without sending yours. You send the first five characters of its SHA-1 hash, get back every leaked ending that belongs to them, and compare on your own machine:

```bash
# On a Mac, use shasum in place of sha1sum
hash=$(printf '%s' 'password123' | sha1sum | tr a-f A-F | cut -c1-40)
curl -s "https://api.pwnedpasswords.com/range/${hash:0:5}" | grep "${hash:5}"
```

A line in the output means the password has leaked. The number at the end is how often. Run this from a script and not as a typed command if the password is a real one, because shells keep a history.

Chrome, Safari, Firefox and most password managers have a similar check built in. For your own accounts, that is the easier way.

## What to do with the result

- **Very weak or weak:** replace it today, starting with email and banking.
- **Fair:** fine for an account you could lose. Replace it anywhere else.
- **Good or strong:** keep it, if it is used once and stored in a password manager.

It is quicker to skip the question. A password from the [Password Generator](/password-generator) with 16 characters or six words doesn't need checking.
