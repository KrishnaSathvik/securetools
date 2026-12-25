import { useEffect, useMemo, useState } from 'react';
import QRCode from 'react-qr-code';
import { CopyButton, DownloadButton, GenerateButton } from '@/components/tool/actions';
import { ToolPage } from '@/components/tool/ToolPage';
import { Choice, Field, Options, Panes, Workspace } from '@/components/tool/Workspace';
import { getTool } from '@/config/tools';
import { toolHead } from '@/lib/head';
import { randomString } from '@/lib/security/secureRandom';
import {
  buildOtpAuthUri,
  DEFAULT_TOTP,
  generateTotpCode,
  generateTotpSecret,
  parseOtpAuthUri,
  secondsLeft,
  secretProblem,
  type TotpAlgorithm,
} from '@/lib/security/totp';

const tool = getTool('two-factor-auth');
const head = toolHead(tool);

// No 0/O or 1/I, because people type these by hand.
const BACKUP_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeBackupCodes = () =>
  Array.from({ length: 10 }, () => `${randomString(4, BACKUP_ALPHABET)}-${randomString(4, BACKUP_ALPHABET)}`);

const spaced = (code: string) => `${code.slice(0, code.length / 2)} ${code.slice(code.length / 2)}`;

export default function TwoFactorAuthPage() {
  const [secret, setSecret] = useState('');
  const [issuer, setIssuer] = useState('Example App');
  const [account, setAccount] = useState('user@example.com');
  const [settings, setSettings] = useState(DEFAULT_TOTP);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  /** Null until the page runs in a browser, so the built HTML never holds a code. */
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setSecret(generateTotpSecret());
    setBackupCodes(makeBackupCodes());
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const enterSecret = (text: string) => {
    const scanned = parseOtpAuthUri(text);
    if (!scanned) return setSecret(text);
    setSecret(scanned.secret);
    setIssuer(scanned.issuer);
    setAccount(scanned.account);
    setSettings(scanned.settings);
  };

  const ready = now !== null;
  const problem = ready ? secretProblem(secret) : null;
  const usable = ready && !problem;
  const step = ready ? Math.floor(now / 1000 / settings.period) : 0;
  const code = useMemo(
    () => (usable ? generateTotpCode(secret, settings, step * settings.period * 1000) : ''),
    [usable, secret, settings, step]
  );
  const uri = useMemo(() => {
    if (!usable) return '';
    return buildOtpAuthUri(secret, issuer.trim() || 'Example App', account.trim() || 'user', settings);
  }, [usable, secret, issuer, account, settings]);
  const left = ready ? secondsLeft(settings.period, now) : settings.period;
  const usual = JSON.stringify(settings) === JSON.stringify(DEFAULT_TOTP);

  return (
    <ToolPage tool={tool} head={head}>
      <Workspace>
        <div className="grid gap-4 bg-raised p-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
          <Field
            label="Secret key, or an otpauth:// address"
            value={secret}
            onChange={enterSecret}
            error={problem}
            placeholder="JBSW Y3DP EHPK 3PXP"
          />
          <div className="flex gap-2 lg:pt-7">
            <GenerateButton onClick={() => setSecret(generateTotpSecret())}>New secret</GenerateButton>
            <CopyButton text={usable ? secret : ''} what="secret key" />
          </div>
        </div>
        <Panes>
          <div className="p-4 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-sm font-medium tracking-normal">Current code</h2>
              <CopyButton text={code} what="code" />
            </div>
            <p className="mt-2 min-h-[1.1em] font-mono text-5xl font-semibold leading-tight tabular-nums sm:text-6xl">
              {code ? spaced(code) : <span className="text-line">{'0'.repeat(settings.digits / 2)} {'0'.repeat(settings.digits / 2)}</span>}
            </p>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-selected" aria-hidden="true">
              <div className="h-full bg-primary" style={{ width: `${(left / settings.period) * 100}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted">
              {usable ? (
                <>
                  New code in <span className="font-mono tabular-nums text-foreground">{left}</span> s
                </>
              ) : (
                'Codes appear here once there is a valid secret.'
              )}
            </p>

            <div className="mt-8 space-y-5 border-t pt-6">
              <div className="flex flex-wrap gap-x-8 gap-y-5">
                <Choice<'6' | '8'>
                  legend="Digits"
                  value={`${settings.digits}`}
                  options={[{ value: '6', label: '6' }, { value: '8', label: '8' }]}
                  onChange={(v) => setSettings({ ...settings, digits: v === '8' ? 8 : 6 })}
                />
                <Choice<'30' | '60'>
                  legend="Changes every"
                  value={`${settings.period}`}
                  options={[{ value: '30', label: '30 s' }, { value: '60', label: '60 s' }]}
                  onChange={(v) => setSettings({ ...settings, period: v === '60' ? 60 : 30 })}
                />
                <Choice<TotpAlgorithm>
                  legend="Hash"
                  value={settings.algorithm}
                  options={[{ value: 'sha1', label: 'SHA-1' }, { value: 'sha256', label: 'SHA-256' }, { value: 'sha512', label: 'SHA-512' }]}
                  onChange={(algorithm) => setSettings({ ...settings, algorithm })}
                />
              </div>
              {!usual && (
                <p className="text-sm text-muted">
                  Some authenticator apps ignore these settings and assume 6 digits, 30 seconds and SHA-1. Test yours before you rely on them.
                </p>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-sm font-medium tracking-normal">QR code</h2>
              <CopyButton text={uri} what="otpauth address" />
            </div>
            <div className="mt-2 flex flex-col gap-6 sm:flex-row lg:flex-col xl:flex-row">
              <div className="h-52 w-52 shrink-0 self-start rounded-md border border-control bg-white p-3">
                {uri && <QRCode value={uri} size={256} className="h-full w-full" fgColor="#000" bgColor="#fff" title="QR code for your authenticator app" />}
              </div>
              <div className="min-w-0 flex-1 space-y-4">
                <Field label="Service name" value={issuer} onChange={setIssuer} />
                <Field label="Account" value={account} onChange={setAccount} />
              </div>
            </div>
            <p className="mt-4 break-all font-mono text-xs leading-relaxed text-muted">{uri || 'otpauth://totp/…'}</p>
          </div>
        </Panes>

        <div className="p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 className="text-sm font-medium tracking-normal">Sample backup codes</h2>
            <div className="flex">
              <button type="button" className="btn btn-quiet" onClick={() => setBackupCodes(makeBackupCodes())}>
                New codes
              </button>
              <CopyButton text={backupCodes.join('\n')} what="backup codes" />
              <DownloadButton text={backupCodes.join('\n')} filename="backup-codes.txt" />
            </div>
          </div>
          <ul className="mt-3 grid min-h-[4.5rem] grid-cols-2 gap-x-6 gap-y-2 font-mono text-sm sm:grid-cols-5">
            {backupCodes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            For testing your own sign-in flow. Real accounts only accept the backup codes their own service gives you.
          </p>
        </div>
      </Workspace>
    </ToolPage>
  );
}
