import { useMemo, useState } from 'react';
import { CopyButton, InputActions } from '@/components/tool/actions';
import { ToolPage } from '@/components/tool/ToolPage';
import { Field, TextPane, Workspace } from '@/components/tool/Workspace';
import { getTool } from '@/config/tools';
import { toolHead } from '@/lib/head';
import { checkHeaders, type HeaderStatus } from '@/lib/security/headers';

const tool = getTool('security-headers-checker');
const head = toolHead(tool);

const EXAMPLE = `HTTP/2 200
content-type: text/html; charset=utf-8
server: nginx/1.18.0
strict-transport-security: max-age=86400
content-security-policy: default-src 'self'; script-src 'self' 'unsafe-inline'
x-content-type-options: nosniff
referrer-policy: unsafe-url
set-cookie: session=8f14e45f; Path=/; HttpOnly`;

const STATUS: Record<HeaderStatus, { label: string; plural: string; className: string }> = {
  bad: { label: 'Fix', plural: 'to fix', className: 'bg-removed text-removed-foreground' },
  missing: { label: 'Missing', plural: 'missing', className: 'bg-removed text-removed-foreground' },
  improve: { label: 'Improve', plural: 'to improve', className: 'border border-control text-foreground' },
  optional: { label: 'Optional', plural: 'optional', className: 'border text-muted' },
  good: { label: 'Good', plural: 'good', className: 'bg-primary text-primary-foreground' },
};

/** Turn whatever was typed into an address that is safe to paste into a shell. */
const shellSafeUrl = (typed: string): string => {
  const text = typed.trim() || 'example.com';
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    return `'${url.href.replace(/'/g, '%27')}'`;
  } catch {
    return "'https://example.com/'";
  }
};

export default function SecurityHeadersPage() {
  const [site, setSite] = useState('');
  const [text, setText] = useState('');
  const findings = useMemo(() => checkHeaders(text), [text]);
  const command = `curl -sIL ${shellSafeUrl(site)}`;
  const fixes = findings.filter((f) => f.fix && f.status !== 'good').map((f) => f.fix);
  const counts = (Object.keys(STATUS) as HeaderStatus[])
    .map((status) => ({ status, count: findings.filter((f) => f.status === status).length }))
    .filter(({ count }) => count > 0);

  return (
    <ToolPage tool={tool} head={head}>
      <Workspace>
        <div className="grid gap-4 bg-raised p-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <Field label="1. Your site" value={site} onChange={setSite} placeholder="example.com" inputMode="url" />
          <div className="min-w-0">
            <p className="mb-2 text-sm text-muted">2. Run this in a terminal</p>
            <div className="flex items-center gap-2 rounded-md border bg-background pl-3">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-2 text-sm">{command}</code>
              <CopyButton text={command} what="command" />
            </div>
          </div>
        </div>
        <TextPane
          label="3. Paste the headers here"
          value={text}
          onChange={setText}
          placeholder={'HTTP/2 200\ncontent-type: text/html\nstrict-transport-security: max-age=31536000'}
          className="!min-h-56"
          actions={<InputActions hasText={!!text} onExample={() => setText(EXAMPLE)} onClear={() => setText('')} />}
        />
        <div aria-live="polite" className="bg-raised px-4 py-3 text-sm">
          {counts.length > 0 ? (
            <p className="flex flex-wrap gap-x-6 gap-y-1">
              {counts.map(({ status, count }) => (
                <span key={status}>
                  <span className="font-mono font-medium">{count}</span> <span className="text-muted">{STATUS[status].plural}</span>
                </span>
              ))}
            </p>
          ) : (
            <p className="text-muted">
              {text.trim() ? 'No headers found. Each line should look like “name: value”.' : 'Results appear here. You can also copy the headers from the Network tab in your browser.'}
            </p>
          )}
        </div>
        {findings.length > 0 && (
          <ul className="divide-y">
            {findings.map((finding, i) => (
              <li key={`${finding.name}-${i}`} className="grid gap-x-6 gap-y-2 p-4 sm:grid-cols-[6rem_minmax(0,1fr)]">
                <span>
                  <span className={`inline-block rounded px-2 py-0.5 text-sm font-medium ${STATUS[finding.status].className}`}>
                    {STATUS[finding.status].label}
                  </span>
                </span>
                <div className="min-w-0">
                  <h2 className="text-base tracking-normal">{finding.name}</h2>
                  {finding.value && <p className="mt-1 break-all font-mono text-sm text-muted">{finding.value}</p>}
                  <p className="mt-1.5 text-[0.9375rem] leading-relaxed">{finding.text}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        {fixes.length > 0 && (
          <div>
            <div className="flex items-center justify-between gap-2 border-b py-1 pl-4 pr-1.5">
              <h2 className="text-sm font-medium tracking-normal">Header lines to send instead</h2>
              <CopyButton text={fixes.join('\n')} what="header lines" />
            </div>
            <pre tabIndex={0} className="overflow-x-auto bg-raised p-4 font-mono text-sm leading-relaxed">
              {fixes.join('\n')}
            </pre>
          </div>
        )}
      </Workspace>
    </ToolPage>
  );
}
