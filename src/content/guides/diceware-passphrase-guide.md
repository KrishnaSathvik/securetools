---
title: "Diceware passphrases: how to make one and how many words you need"
seoTitle: "Diceware Passphrases: How to Make One, and How Many Words"
description: Make a passphrase with five dice or a generator, see how strong 4 to 8 words are, and learn which small changes make it weaker without you noticing.
tool: password-generator
date: 2026-12-25
updated: 2026-12-25
related: password-security-guide, password-strength-analysis-without-breach-database
---
Diceware is a way to pick a passphrase with dice: roll five of them, look the number up in a list of 7,776 words, and write the word down. Do that six times and you have a passphrase that is as hard to guess as 12 random characters and far easier to type. Arnold Reinhold came up with it in the 1990s.

The strength comes from the dice, not from the words. An attacker may know the list and that you used Diceware. They still have to guess which of the 7,776 words came up each time.

## Make one with dice

1. Open the [EFF large word list](https://www.eff.org/dice). Each word has a five-digit number, from 11111 to 66666.
2. Roll five dice and read them from left to right. Say you get 4, 1, 6, 2, 3.
3. Look up 41623. The word is `myself`.
4. Repeat until you have six words, and keep them in the order you rolled them.
5. Write them with a space or hyphen between them, all in lower case.

Six rolls of 41623, 26315, 55142, 13364, 62251 and 34426 give this one. Don't use it, because it is printed here:

```text
myself extending smartly blame thrower immature
```

One die rolled five times works just as well.

## How many words you need

Each word adds 12.9 bits, which means 7,776 times more guesses.

| Words | Bits | Fast hash, 100 billion guesses/s | Slow hash, 100,000 guesses/s | Random characters with the same strength |
|-------|------|----------------------------------|------------------------------|-------------------------------|
| 4 | 52 | 5 hours | 579 years | 8 |
| 5 | 65 | 5 years | 5 million years | 10 |
| 6 | 78 | 35 thousand years | 35 billion years | 12 |
| 7 | 90 | 272 million years | Over a trillion years | 14 |
| 8 | 103 | Over a trillion years | Over a trillion years | 16 |

**Use six.** Both Reinhold and the EFF recommend it for most purposes. Take seven or eight for something that has to stay secret for many years or is worth a lot to someone. The four words in the well-known "correct horse battery staple" comic can hold up on a website that stores passwords well. They are too few for a file that someone can copy and attack on their own computers.

## Dice or a generator

A generator is as good as dice if it uses a cryptographic random source. The [Password Generator](/password-generator) does: choose Passphrase, and it picks from the same EFF list with your browser's own generator and shows the bits and crack times.

Dice are worth the five minutes when you don't trust the computer, for example because it is the one you are about to encrypt. Nothing on a screen or in a clipboard can leak what you only wrote on paper.

What doesn't work is picking words yourself. People choose words that go together, common ones, and ones from their own life, and guessing tools start there.

In a script, use a random source made for secrets. In Python, with the list downloaded from the EFF:

```python
import secrets

with open("eff_large_wordlist.txt") as file:
    words = [line.split()[1] for line in file]

print("-".join(secrets.choice(words) for _ in range(6)))
```

## Which word list

| List | Words | Dice per word | Bits per word | Good to know |
|------|-------|---------------|---------------|--------------|
| EFF large | 7,776 | 5 | 12.9 | Common words, 7 letters on average |
| Original Diceware | 7,776 | 5 | 12.9 | Shorter, but with odd entries, numbers and symbols |
| EFF short | 1,296 | 4 | 10.3 | Up to 5 letters. Take 8 words in place of 6 |

The EFF large list suits most people. On that list, no word is the start of another, so a passphrase stays clear even when you leave out the spaces. On the original list, two short words can run together into a different one, so keep the spaces there.

## Changes that make it weaker

- **Rolling again until you like it.** If you pick the nicest of eight passphrases, you can lose up to 3 bits. That is small. Swapping single words until the result makes sense costs far more.
- **Putting the words in a nicer order.** Six words can be ordered 720 ways, so this gives away up to 9.5 bits, most of a word.
- **Making a sentence of it.** Each word you change or add to fix the grammar is no longer random.
- **Using it twice.** One leak then opens both.

Make up a story that links the words in the order you rolled them. That helps you remember it and changes nothing.

## When a site wants digits and symbols

Add a capital, a digit and a symbol at the end, such as `B7!`, and don't count them. One more word adds about four times as many bits as one random digit.

Some sites also have a maximum. Six words from the EFF large list take up to 59 characters with the spaces. That fits Wi-Fi passwords, which allow 63, and bcrypt, which reads only the first 72 bytes. If a site allows only 16 or 20, use random characters there and let a password manager remember them.

## Where to use one

Use a passphrase for the few secrets you type yourself:

- your password manager
- the sign-in to your computer
- disk encryption
- an SSH or PGP key, or a backup file

Everything else belongs in the password manager as random characters. [How to make and store passwords](/blog/password-security-guide) explains how to divide them.

Type a new passphrase several times on the first day and once a day for a week. Keep the paper somewhere safe until you no longer need it, and longer if nobody else could get into your accounts in an emergency.
