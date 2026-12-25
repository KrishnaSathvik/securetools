import { COMMON_PASSWORDS, estimateEntropy, type EntropyEstimate } from './passwordStrength';

export type Strength = 'Very weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';

/** One scale for the generator and the checker, in bits of entropy. */
export const strengthFor = (bits: number): Strength => {
  if (bits < 25) return 'Very weak';
  if (bits < 40) return 'Weak';
  if (bits < 60) return 'Fair';
  if (bits < 75) return 'Good';
  return 'Strong';
};

/** Guesses a second in the two cases shown next to a password. */
export const FAST_GUESSES = 100e9;
export const SLOW_GUESSES = 100e3;

/** Average time to hit a password: half of all possibilities have to be tried. */
export const crackTime = (bits: number, guessesPerSecond: number): string => {
  const seconds = 2 ** (bits - 1) / guessesPerSecond;
  const unit = (value: number, name: string) => {
    const rounded = Math.max(1, Math.round(value));
    return `${rounded} ${name}${rounded === 1 ? '' : 's'}`;
  };
  if (seconds < 1) return 'under a second';
  if (seconds < 60) return unit(seconds, 'second');
  if (seconds < 3600) return unit(seconds / 60, 'minute');
  if (seconds < 86_400) return unit(seconds / 3600, 'hour');
  if (seconds < 31_557_600) return unit(seconds / 86_400, 'day');
  const years = seconds / 31_557_600;
  if (years < 1e3) return unit(years, 'year');
  if (years < 1e6) return `${Math.round(years / 1e3)} thousand years`;
  if (years < 1e9) return `${Math.round(years / 1e6)} million years`;
  if (years < 1e12) return `${Math.round(years / 1e9)} billion years`;
  return 'over a trillion years';
};

export interface PasswordReport {
  estimate: EntropyEstimate;
  strength: Strength;
  /** What makes the password easier to guess. */
  findings: string[];
  /** One thing to do next. */
  advice: string;
}

const RUN = /(?:012|123|234|345|456|567|678|789|890|abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)/i;
const KEYBOARD = ['qwerty', 'asdfgh', 'zxcvbn', 'qwertz', 'azerty', '1q2w3e', '1qaz2wsx'];

export const ratePassword = (password: string): PasswordReport => {
  const estimate = estimateEntropy(password);
  const strength = strengthFor(estimate.bits);
  const lower = password.toLowerCase();
  const findings: string[] = [];

  if (estimate.isCommonPassword) {
    findings.push('It is one of the most used passwords, or one with a small change. Those are tried first.');
  } else if (COMMON_PASSWORDS.some((common) => common.length >= 5 && lower.includes(common))) {
    findings.push('It contains one of the most used passwords.');
  } else if (estimate.hasDictionaryWord && !estimate.isPassphrase) {
    findings.push('It contains a dictionary word. Capitals and swaps such as @ for a add very little.');
  }
  if (estimate.hasYear) findings.push('It contains a year. Guessing tools add years to words by default.');
  if (KEYBOARD.some((run) => lower.includes(run))) findings.push('It follows a row of keys on the keyboard.');
  else if (RUN.test(password)) findings.push('It contains a run such as 123 or abc.');
  if (/(.)\1{2,}/.test(password)) findings.push('It repeats the same character three times or more.');
  if (!estimate.isPassphrase && password.length < 12) {
    findings.push(`It has only ${password.length} character${password.length === 1 ? '' : 's'}.`);
  }
  if (estimate.isPassphrase) {
    findings.push(
      `It reads as ${estimate.wordCount} words, so it is rated by word and not by letter. That only holds if the words were picked at random.`
    );
  }

  let advice = 'Use it for one account only and keep it in a password manager.';
  if (strength !== 'Strong') {
    advice = estimate.isPassphrase
      ? 'Add words until you have six or more, picked at random and not from a sentence.'
      : 'Replace it with a random password of 16 characters or more, or six random words.';
  }
  return { estimate, strength, findings, advice };
};
