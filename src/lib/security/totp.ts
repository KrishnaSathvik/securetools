import { createGuardrails, generateSecret, generateSync, generateURI } from 'otplib';

export type TotpAlgorithm = 'sha1' | 'sha256' | 'sha512';

export interface TotpSettings {
  algorithm: TotpAlgorithm;
  digits: 6 | 8;
  /** Seconds each code is valid. */
  period: 30 | 60;
}

/** What authenticator apps assume when a QR code doesn't say otherwise. */
export const DEFAULT_TOTP: TotpSettings = { algorithm: 'sha1', digits: 6, period: 30 };

// Many services still hand out 80-bit secrets (16 characters). The library
// refuses those by default, so lower its limit to what is in use.
const guardrails = createGuardrails({ MIN_SECRET_BYTES: 5 });

/** New random secret: 20 bytes as Base32, the length RFC 4226 recommends. */
export const generateTotpSecret = (): string => generateSecret();

/** Services print secrets in lower case and in groups. Apps ignore both, and so do we. */
export const cleanSecret = (secret: string): string => secret.replace(/[\s-]/g, '').replace(/=+$/, '').toUpperCase();

/** Why a pasted secret can't be used, or null when it can. */
export const secretProblem = (secret: string): string | null => {
  const clean = cleanSecret(secret);
  if (!clean) return 'Enter a secret key or make a new one.';
  const bad = /[^A-Z2-7]/.exec(clean);
  if (bad) return `“${bad[0]}” can’t be in a Base32 secret. Only the letters A to Z and the digits 2 to 7 are used.`;
  if (clean.length < 8) return 'This secret is too short. Most have 16 or 32 characters.';
  return null;
};

export const generateTotpCode = (secret: string, settings: TotpSettings = DEFAULT_TOTP, now = Date.now()): string =>
  generateSync({ secret: cleanSecret(secret), ...settings, epoch: Math.floor(now / 1000), guardrails });

export const secondsLeft = (period: number, now = Date.now()): number => period - (Math.floor(now / 1000) % period);

export const buildOtpAuthUri = (
  secret: string,
  issuer: string,
  account: string,
  { algorithm, digits, period }: TotpSettings = DEFAULT_TOTP
): string => generateURI({ secret: cleanSecret(secret), issuer, label: account, algorithm, digits, period });

/** Read an otpauth://totp/ address, the text inside a 2FA QR code. Null if it isn't one. */
export const parseOtpAuthUri = (
  text: string
): { secret: string; issuer: string; account: string; settings: TotpSettings } | null => {
  const match = /^otpauth:\/\/totp\/([^?]*)\?(.*)$/i.exec(text.trim());
  if (!match) return null;
  const params = new URLSearchParams(match[2]);
  const secret = params.get('secret');
  if (!secret) return null;
  let label = match[1];
  try {
    label = decodeURIComponent(label);
  } catch {
    // Keep the raw label.
  }
  const at = label.indexOf(':');
  const algorithm = (params.get('algorithm') ?? 'sha1').toLowerCase();
  return {
    secret: cleanSecret(secret),
    issuer: params.get('issuer') ?? (at > 0 ? label.slice(0, at) : ''),
    account: label.slice(at + 1).trim(),
    settings: {
      algorithm: algorithm === 'sha256' || algorithm === 'sha512' ? algorithm : 'sha1',
      digits: params.get('digits') === '8' ? 8 : 6,
      period: params.get('period') === '60' ? 60 : 30,
    },
  };
};
