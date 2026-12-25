import { useMemo, useState } from 'react';
import { RevealButton } from '@/components/tool/actions';
import { ToolPage } from '@/components/tool/ToolPage';
import { Field, Stats, Workspace } from '@/components/tool/Workspace';
import { getTool } from '@/config/tools';
import { toolHead } from '@/lib/head';
import { crackTime, FAST_GUESSES, ratePassword, SLOW_GUESSES, type Strength } from '@/lib/security/passwordRating';

const tool = getTool('password-strength-analyzer');
const head = toolHead(tool);
const EXAMPLE = 'Summer2024!';
const STEPS: Strength[] = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];

export default function PasswordStrengthPage() {
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);
  const report = useMemo(() => (password ? ratePassword(password) : null), [password]);
  const step = report ? STEPS.indexOf(report.strength) : -1;
  const weak = step >= 0 && step < 2;

  return (
    <ToolPage tool={tool} head={head}>
      <Workspace>
        <div className="flex flex-wrap items-end gap-2 bg-raised p-4 sm:p-6">
          <Field
            label="Password to check"
            type={shown ? 'text' : 'password'}
            value={password}
            onChange={setPassword}
            // Keeps password managers from offering to save what is typed here.
            autoComplete="new-password"
            className="w-full sm:w-auto sm:flex-1"
            actions={<RevealButton shown={shown} what="password" onToggle={() => setShown(!shown)} />}
          />
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              setPassword(EXAMPLE);
              setShown(true);
            }}
          >
            Example
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => setPassword('')} disabled={!password}>
            Clear
          </button>
        </div>

        <div className="p-4 sm:p-6">
          <p className="text-sm text-muted">Strength</p>
          <p aria-live="polite" className={`mt-1 text-3xl font-semibold tracking-tight ${weak ? 'text-danger' : ''}`}>
            {report?.strength ?? <span className="text-muted">Type a password</span>}
          </p>
          <div className="mt-4 grid grid-cols-5 gap-1.5" aria-hidden="true">
            {STEPS.map((name, i) => (
              <span key={name} className={`h-1.5 rounded-full ${i > step ? 'bg-selected' : weak ? 'bg-danger' : 'bg-primary'}`} />
            ))}
          </div>
          {report ? (
            <>
              {report.findings.length > 0 && (
                <ul className="mt-6 list-disc space-y-2 pl-5 marker:text-primary">
                  {report.findings.map((finding) => (
                    <li key={finding}>{finding}</li>
                  ))}
                </ul>
              )}
              <p className="mt-5">
                <span className="font-medium">Next step: </span>
                {report.advice}
              </p>
            </>
          ) : (
            <p className="mt-6 max-w-2xl text-muted">
              Try one that is built like yours, not the real one. Nothing you type is sent or saved, but a habit of typing passwords into websites is a risky one.
            </p>
          )}
        </div>

        <Stats
          items={[
            { label: 'Entropy', value: report ? `${report.estimate.bits.toFixed(0)} bits` : '–' },
            { label: 'If every character were random', value: report ? `${report.estimate.charsetBits.toFixed(0)} bits` : '–' },
            { label: 'Time to crack, fast hash', value: report ? crackTime(report.estimate.bits, FAST_GUESSES) : '–' },
            { label: 'Slow hash', value: report ? crackTime(report.estimate.bits, SLOW_GUESSES) : '–' },
          ]}
        />
      </Workspace>
    </ToolPage>
  );
}
