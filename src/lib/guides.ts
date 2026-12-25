/**
 * Guides are markdown files in src/content/guides. The file name is the slug
 * and the header block holds the title, description, tool and dates.
 */
export interface Guide {
  slug: string;
  path: string;
  title: string;
  seoTitle: string;
  description: string;
  /** Slug of the tool this guide belongs to. */
  tool: string;
  date: string;
  updated: string;
  related: string[];
  body: string;
  minutes: number;
}

const WORDS_PER_MINUTE = 225;

export const parseGuide = (slug: string, source: string): Guide => {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replace(/\r\n/g, '\n'));
  if (!match) throw new Error(`Guide "${slug}" has no header block`);
  const meta: Record<string, string> = {};
  for (const line of match[1].split('\n')) {
    const at = line.indexOf(':');
    meta[line.slice(0, at).trim()] = line
      .slice(at + 1)
      .trim()
      .replace(/^"(.*)"$/, '$1');
  }
  const required = (key: string): string => {
    if (!meta[key]) throw new Error(`Guide "${slug}" is missing "${key}"`);
    return meta[key];
  };
  const body = match[2].trim();
  return {
    slug,
    path: `/blog/${slug}`,
    title: required('title'),
    seoTitle: meta.seoTitle || required('title'),
    description: required('description'),
    tool: required('tool'),
    date: required('date'),
    updated: required('updated'),
    related: (meta.related ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    body,
    minutes: Math.max(1, Math.ceil(body.split(/\s+/).length / WORDS_PER_MINUTE)),
  };
};

const files = import.meta.glob<string>('../content/guides/*.md', { query: '?raw', import: 'default', eager: true });

export const GUIDES: Guide[] = Object.entries(files).map(([file, source]) =>
  parseGuide(file.split('/').pop()!.replace(/\.md$/, ''), source)
);

export const getGuide = (slug = ''): Guide | undefined => GUIDES.find((guide) => guide.slug === slug);

/** Dates are plain days, so format them in UTC to get the same text everywhere. */
export const formatDate = (day: string): string =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
