import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TOOLS } from '@/config/tools';
import { checkHeaders } from '../security/headers';
import { GUIDES, getGuide } from '../guides';
import { guideHead, guidesHead, homeHead, notFoundHead, renderHead, toolHead } from '../head';

const paths = new Set(['/', '/blog', ...TOOLS.map((t) => t.path), ...GUIDES.map((g) => g.path)]);

describe('guides', () => {
  it('lists every guide under exactly one tool, and its own header agrees', () => {
    const listed = TOOLS.flatMap((t) => t.guides.map((g) => [g.slug, t.slug]));
    expect(listed.map(([slug]) => slug).sort()).toEqual(GUIDES.map((g) => g.slug).sort());
    for (const [slug, tool] of listed) expect(getGuide(slug)?.tool).toBe(tool);
  });

  it('uses the same titles in the tool list as in the guide', () => {
    for (const { slug, title } of TOOLS.flatMap((t) => t.guides)) expect(getGuide(slug)?.title).toBe(title);
  });

  it('only links to pages that exist', () => {
    for (const guide of GUIDES) {
      for (const slug of guide.related) expect(getGuide(slug), `${guide.slug} -> ${slug}`).toBeDefined();
      for (const [, href] of guide.body.matchAll(/\]\((\/[^)#]*)/g)) {
        expect(paths.has(href), `${guide.slug} -> ${href}`).toBe(true);
      }
    }
  });
});

describe('page heads', () => {
  const heads = [homeHead, guidesHead, ...TOOLS.map(toolHead), ...GUIDES.map(guideHead)];

  it('gives every page its own title and description', () => {
    expect(new Set(heads.map((h) => h.title)).size).toBe(heads.length);
    expect(new Set(heads.map((h) => h.description)).size).toBe(heads.length);
  });

  it('keeps titles and descriptions short enough for search results', () => {
    for (const head of heads) {
      expect(head.title.length, head.title).toBeLessThanOrEqual(70);
      expect(head.description.length, head.description).toBeLessThanOrEqual(170);
      expect(head.description.length, head.description).toBeGreaterThanOrEqual(100);
    }
  });

  it('writes one canonical address and escapes text', () => {
    const html = renderHead({ title: 'A "b" <c>', description: 'x & y', path: '/two-factor-auth' });
    expect(html).toContain('<title>A &quot;b&quot; &lt;c&gt;</title>');
    expect(html).toContain('<link rel="canonical" href="https://www.securetools.dev/two-factor-auth" />');
    expect(html).toContain('content="x &amp; y"');
  });

  it('keeps the not-found page out of search', () => {
    const html = renderHead(notFoundHead);
    expect(html).toContain('content="noindex"');
    expect(html).not.toContain('canonical');
  });
});

describe('redirects', () => {
  const { redirects } = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
    redirects: { source: string; destination: string; permanent: boolean }[];
  };

  it('send old addresses to pages that exist, and never hide a live page', () => {
    for (const { source, destination, permanent } of redirects) {
      expect(permanent).toBe(true);
      expect(paths.has(destination), destination).toBe(true);
      expect(paths.has(source), source).toBe(false);
    }
  });
});

describe('our own headers', () => {
  it('pass our own checker', () => {
    const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
      headers: { source: string; headers: { key: string; value: string }[] }[];
    };
    const sent = headers.find((h) => h.source === '/(.*)')!.headers;
    const findings = checkHeaders(sent.map((h) => `${h.key}: ${h.value}`).join('\n'));
    expect(findings.filter((f) => f.status !== 'good')).toEqual([]);
  });
});

describe('policies shown in the CSP guide', () => {
  it('pass our own checker once they are sent as one line', () => {
    const { body } = getGuide('content-security-policy-examples')!;
    const policies = [...body.matchAll(/```text\n([\s\S]*?)```/g)].map(([, text]) => text.replace(/\s+/g, ' ').trim()).filter((text) => text.startsWith('default-src'));
    expect(policies).toHaveLength(1);
    const next = [...body.matchAll(/^ {4}["`](.+)["`],$/gm)].map(([, part]) => part.replace(/\$\{dev[^}]*\}/, '')).join('; ');
    expect(next).toContain("frame-ancestors 'none'");
    for (const policy of [...policies, next]) {
      const csp = checkHeaders(`Content-Security-Policy: ${policy}`).find((f) => f.name === 'Content-Security-Policy');
      expect(csp?.status, policy).toBe('good');
    }
  });
});
