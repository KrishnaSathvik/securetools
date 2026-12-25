import { PAGES_UPDATED, SITE_NAME, SITE_URL } from '@/config/site';
import { TOOLS } from '@/config/tools';
import { GUIDES } from '@/lib/guides';
import { SISTER_SITES } from '@/lib/sisterSites';

/** Set to false to keep public pages out of model training. Search crawlers stay allowed. */
const ALLOW_TRAINING_CRAWLERS = true;
const SEARCH_CRAWLERS = ['Googlebot', 'OAI-SearchBot', 'Claude-SearchBot', 'Claude-User'];
const TRAINING_CRAWLERS = ['GPTBot', 'ClaudeBot', 'Google-Extended'];

const link = (name: string, url: string, text: string) => `- [${name}](${url}): ${text}`;

export function buildLlmsTxt(): string {
  return `# ${SITE_NAME}

> Security tools for developers. They run in the browser, and what you type into them is not uploaded.

## Tools

${TOOLS.map((t) => link(t.name, SITE_URL + t.path, t.summary)).join('\n')}

## Guides

${link('All guides', `${SITE_URL}/blog`, 'Every guide, grouped by tool.')}
${GUIDES.map((g) => link(g.title, SITE_URL + g.path, g.description)).join('\n')}

## Related sites

${SISTER_SITES.map((s) => link(s.name, s.url, s.blurb)).join('\n')}
`;
}

const crawlerRules = (agents: string[], allow: boolean): string =>
  agents.map((agent) => `User-agent: ${agent}\n${allow ? 'Allow' : 'Disallow'}: /`).join('\n\n');

export function buildRobotsTxt({ allowTraining = ALLOW_TRAINING_CRAWLERS } = {}): string {
  return `# ${SITE_NAME}
# ${SITE_URL}

User-agent: *
Allow: /

# Search and discovery
${crawlerRules(SEARCH_CRAWLERS, true)}

# Training, separate from search. Currently: ${allowTraining ? 'allow' : 'disallow'}
${crawlerRules(TRAINING_CRAWLERS, allowTraining)}

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

export function buildSitemap(): string {
  const newestGuide = GUIDES.map((g) => g.updated).sort().pop() ?? PAGES_UPDATED;
  const pages = [
    { path: '/', updated: PAGES_UPDATED },
    ...TOOLS.map((t) => ({ path: t.path, updated: PAGES_UPDATED })),
    { path: '/blog', updated: newestGuide },
    ...GUIDES.map((g) => ({ path: g.path, updated: g.updated })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE_URL}${p.path}</loc><lastmod>${p.updated}</lastmod></url>`).join('\n')}
</urlset>
`;
}
