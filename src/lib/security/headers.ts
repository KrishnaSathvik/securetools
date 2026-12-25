/**
 * Reads a pasted HTTP response head and explains its security headers.
 * Works on the text only. Nothing is requested.
 */
export type HeaderStatus = 'good' | 'improve' | 'bad' | 'missing' | 'optional';

export interface HeaderFinding {
  name: string;
  status: HeaderStatus;
  value?: string;
  /** What the value, or its absence, means. */
  text: string;
  /** Header line to send instead. */
  fix?: string;
}

export type ParsedHeaders = Map<string, string[]>;

const HEADER_LINE = /^\s*([!#$%&'*+.^_`|~0-9A-Za-z-]+)\s*:\s?(.*)$/;

/**
 * Accepts `curl -I` output (redirects included, the last response wins), the
 * raw view in browser dev tools, and dev tools rows where the value is on the
 * line after the name.
 */
export const parseHeaders = (text: string): ParsedHeaders => {
  const lines = text.replace(/\r/g, '').split('\n');
  const lastStatus = lines.reduce((last, line, i) => (/^\s*HTTP\/[\d.]+\s+\d{3}/i.test(line) ? i : last), -1);
  const headers: ParsedHeaders = new Map();
  let waiting: string | null = null;
  for (const line of lines.slice(lastStatus + 1)) {
    // curl -v puts "< " in front of response headers.
    const clean = line.replace(/^\s*<\s/, '');
    if (!clean.trim()) continue;
    if (waiting) {
      headers.get(waiting)!.push(clean.trim());
      waiting = null;
      continue;
    }
    const match = HEADER_LINE.exec(clean);
    if (!match) continue;
    const name = match[1].toLowerCase();
    if (!headers.has(name)) headers.set(name, []);
    if (match[2].trim()) headers.get(name)!.push(match[2].trim());
    else waiting = name;
  }
  return headers;
};

const directives = (policy: string): Map<string, string[]> => {
  const map = new Map<string, string[]>();
  for (const part of policy.split(';')) {
    const [name, ...values] = part.trim().split(/\s+/);
    // A repeated directive is ignored by browsers.
    if (name && !map.has(name.toLowerCase())) map.set(name.toLowerCase(), values);
  }
  return map;
};

const STARTER_CSP =
  "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";

const checkCsp = (headers: ParsedHeaders): HeaderFinding => {
  const name = 'Content-Security-Policy';
  const values = headers.get('content-security-policy');
  if (!values?.length) {
    const reportOnly = headers.get('content-security-policy-report-only')?.[0];
    if (reportOnly) {
      return {
        name,
        status: 'improve',
        value: `Report-Only: ${reportOnly}`,
        text: 'The policy only reports. It blocks nothing until it is sent as Content-Security-Policy.',
      };
    }
    return {
      name,
      status: 'missing',
      text: 'Without a policy, a script that gets injected into the page runs like your own. Start in report-only mode and see what it would block.',
      fix: `Content-Security-Policy-Report-Only: ${STARTER_CSP}`,
    };
  }
  const value = values.join(', ');
  const csp = directives(values[0]);
  const scripts = csp.get('script-src') ?? csp.get('default-src');
  if (!scripts) {
    return {
      name,
      status: 'improve',
      value,
      text: 'The policy says nothing about scripts, so it doesn’t protect against injected ones. Add script-src or default-src.',
      fix: `${name}: ${STARTER_CSP}`,
    };
  }
  const lower = scripts.map((s) => s.toLowerCase());
  const strict = lower.some((s) => /^'(nonce-|sha(256|384|512)-)/.test(s)) || lower.includes("'strict-dynamic'");
  const problems: string[] = [];
  if (lower.includes("'unsafe-inline'") && !strict) {
    problems.push('script-src allows \'unsafe-inline\', so injected inline scripts run. Use a nonce or a hash.');
  }
  if (lower.includes("'unsafe-eval'")) problems.push('script-src allows \'unsafe-eval\', which lets text be run as code.');
  if (!lower.includes("'strict-dynamic'") && lower.some((s) => ['*', 'http:', 'https:', 'data:'].includes(s))) {
    problems.push('script-src accepts scripts from any site. List the ones you use.');
  }
  if (!csp.has('object-src') && !csp.has('default-src')) problems.push('Add object-src \'none\'.');
  if (!csp.has('base-uri')) problems.push('Add base-uri \'self\'. It isn’t covered by default-src.');
  if (problems.length) return { name, status: 'improve', value, text: problems.join(' ') };
  return { name, status: 'good', value, text: 'Scripts are limited to sources you listed.' };
};

const checkHsts = (headers: ParsedHeaders): HeaderFinding => {
  const name = 'Strict-Transport-Security';
  const value = headers.get('strict-transport-security')?.[0];
  const fix = `${name}: max-age=31536000`;
  if (!value) {
    return {
      name,
      status: 'missing',
      text: 'Browsers may still try plain HTTP first, which can be intercepted. Add this once every page works over HTTPS.',
      fix,
    };
  }
  const maxAge = /max-age\s*=\s*"?(\d+)/i.exec(value)?.[1];
  if (maxAge === undefined) return { name, status: 'bad', value, text: 'There is no max-age, so browsers ignore the header.', fix };
  const seconds = Number(maxAge);
  const days = Math.round(seconds / 86_400);
  if (seconds === 0) return { name, status: 'bad', value, text: 'max-age=0 switches the protection off.', fix };
  if (seconds < 15_552_000) {
    return {
      name,
      status: 'improve',
      value,
      text: `Browsers remember this for only ${days < 1 ? 'part of a day' : days === 1 ? '1 day' : `${days} days`}. Use a year once HTTPS has proven stable.`,
      fix,
    };
  }
  if (/preload/i.test(value) && (seconds < 31_536_000 || !/includesubdomains/i.test(value))) {
    return { name, status: 'improve', value, text: 'preload needs a max-age of at least a year and includeSubDomains.', fix: `${fix}; includeSubDomains; preload` };
  }
  return {
    name,
    status: 'good',
    value,
    text: `Browsers use HTTPS only, for ${days} days after each visit${/includesubdomains/i.test(value) ? ', on subdomains too' : ''}.`,
  };
};

const checkFraming = (headers: ParsedHeaders): HeaderFinding => {
  const csp = headers.get('content-security-policy')?.[0];
  const ancestors = csp ? directives(csp).get('frame-ancestors') : undefined;
  const xfo = headers.get('x-frame-options')?.[0];
  if (ancestors) {
    const value = `frame-ancestors ${ancestors.join(' ')}`;
    if (ancestors.some((s) => ['*', 'http:', 'https:'].includes(s))) {
      return { name: 'X-Frame-Options', status: 'bad', value, text: 'frame-ancestors lets any site put this page in a frame.', fix: 'X-Frame-Options: DENY' };
    }
    return { name: 'X-Frame-Options', status: 'good', value, text: 'Your CSP has frame-ancestors, which replaces X-Frame-Options in current browsers.' };
  }
  if (!xfo) {
    return {
      name: 'X-Frame-Options',
      status: 'missing',
      text: 'Any site can put this page in a hidden frame and trick people into clicking it. Use DENY, or SAMEORIGIN if you frame your own pages.',
      fix: 'X-Frame-Options: DENY',
    };
  }
  if (/^(deny|sameorigin)$/i.test(xfo)) {
    return { name: 'X-Frame-Options', status: 'good', value: xfo, text: /^deny$/i.test(xfo) ? 'No site can put this page in a frame.' : 'Only your own site can put this page in a frame.' };
  }
  return { name: 'X-Frame-Options', status: 'bad', value: xfo, text: 'Browsers ignore this value. Only DENY and SAMEORIGIN work.', fix: 'X-Frame-Options: DENY' };
};

const checkNosniff = (headers: ParsedHeaders): HeaderFinding => {
  const name = 'X-Content-Type-Options';
  const value = headers.get('x-content-type-options')?.[0];
  const fix = `${name}: nosniff`;
  if (!value) return { name, status: 'missing', text: 'Browsers may guess a file’s type and run an upload as a script.', fix };
  if (/^nosniff$/i.test(value)) return { name, status: 'good', value, text: 'Browsers stick to the type you declare.' };
  return { name, status: 'bad', value, text: 'nosniff is the only value that works.', fix };
};

const checkReferrer = (headers: ParsedHeaders): HeaderFinding => {
  const name = 'Referrer-Policy';
  const value = headers.get('referrer-policy')?.join(', ');
  const fix = `${name}: strict-origin-when-cross-origin`;
  if (!value) {
    return {
      name,
      status: 'optional',
      text: 'Current browsers already use strict-origin-when-cross-origin. Sending it covers older ones.',
      fix,
    };
  }
  const known = ['no-referrer', 'no-referrer-when-downgrade', 'origin', 'origin-when-cross-origin', 'same-origin', 'strict-origin', 'strict-origin-when-cross-origin', 'unsafe-url'];
  // In a list, the last value the browser knows is used.
  const used = value.toLowerCase().split(',').map((s) => s.trim()).filter((s) => known.includes(s)).pop();
  if (!used) return { name, status: 'bad', value, text: 'Browsers don’t know this value and ignore it.', fix };
  if (used === 'unsafe-url') return { name, status: 'bad', value, text: 'Other sites receive the full address of your pages, query string included.', fix };
  if (used === 'no-referrer-when-downgrade') {
    return { name, status: 'improve', value, text: 'Other HTTPS sites receive the full address of your pages, query string included.', fix };
  }
  if (used === 'origin' || used === 'origin-when-cross-origin') {
    return { name, status: 'improve', value, text: 'Your domain is also sent to plain HTTP sites. The strict- version leaves those out.', fix };
  }
  return { name, status: 'good', value, text: 'Other sites see your domain at most, never the full address.' };
};

const checkPermissions = (headers: ParsedHeaders): HeaderFinding => {
  const name = 'Permissions-Policy';
  const value = headers.get('permissions-policy')?.join(', ');
  if (value) return { name, status: 'good', value, text: 'You decide which browser features this page and its frames can use.' };
  return {
    name,
    status: 'optional',
    text: 'Turns off features you don’t use, so an injected script can’t ask for them.',
    fix: `${name}: camera=(), microphone=(), geolocation=()`,
  };
};

const checkOpener = (headers: ParsedHeaders): HeaderFinding => {
  const name = 'Cross-Origin-Opener-Policy';
  const value = headers.get('cross-origin-opener-policy')?.[0];
  if (value && !/^unsafe-none/i.test(value)) return { name, status: 'good', value, text: 'Pages from other sites can’t keep a handle on your window.' };
  return {
    name,
    status: 'optional',
    value,
    text: 'Cuts the link between your window and ones opened from other sites. It can break sign-in pop-ups, so test those.',
    fix: `${name}: same-origin`,
  };
};

const checkCookies = (headers: ParsedHeaders): HeaderFinding[] =>
  (headers.get('set-cookie') ?? []).map((cookie) => {
    const cookieName = cookie.split('=')[0].trim();
    const flags = cookie.split(';').slice(1).map((s) => s.trim().toLowerCase());
    const missing = [
      flags.includes('secure') ? '' : 'Secure',
      flags.includes('httponly') ? '' : 'HttpOnly',
      flags.some((f) => f.startsWith('samesite=')) ? '' : 'SameSite',
    ].filter(Boolean);
    // Never show the cookie's value: it may be a live session.
    const value = [`${cookieName}=…`, ...cookie.split(';').slice(1).map((s) => s.trim())].join('; ');
    return missing.length
      ? {
          name: 'Set-Cookie',
          status: 'improve' as const,
          value,
          text: `Missing ${missing.join(', ')}. A session cookie needs all three. Leave HttpOnly off only if your own script has to read the cookie.`,
        }
      : { name: 'Set-Cookie', status: 'good' as const, value, text: 'Sent over HTTPS only, out of reach of scripts, and limited across sites.' };
  });

const checkExtras = (headers: ParsedHeaders): HeaderFinding[] => {
  const found: HeaderFinding[] = [];
  const server = headers.get('server')?.[0];
  if (server && /\d/.test(server)) {
    found.push({ name: 'Server', status: 'improve', value: server, text: 'Shows the exact version, which helps someone look up known holes. Hide the number.' });
  }
  const powered = headers.get('x-powered-by')?.[0];
  if (powered) {
    found.push({ name: 'X-Powered-By', status: 'improve', value: powered, text: 'Tells visitors what the site runs on and does nothing for them. Remove it.' });
  }
  const xss = headers.get('x-xss-protection')?.[0];
  if (xss && !/^0/.test(xss)) {
    found.push({ name: 'X-XSS-Protection', status: 'improve', value: xss, text: 'Controlled a filter that browsers have removed, and that could itself be abused. Remove it or send 0.' });
  }
  return found;
};

const ORDER: HeaderStatus[] = ['bad', 'missing', 'improve', 'optional', 'good'];

export const checkHeaders = (text: string): HeaderFinding[] => {
  const headers = parseHeaders(text);
  if (headers.size === 0) return [];
  const findings = [
    checkCsp(headers),
    checkHsts(headers),
    checkFraming(headers),
    checkNosniff(headers),
    ...checkCookies(headers),
    ...checkExtras(headers),
    checkReferrer(headers),
    checkPermissions(headers),
    checkOpener(headers),
  ];
  return findings.sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
};
