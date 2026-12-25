import { describe, expect, it } from 'vitest';
import { GUIDES } from '../guides';
import { buildLlmsTxt, buildRobotsTxt, buildSitemap } from '../discoveryFiles';

describe('buildLlmsTxt', () => {
  const llms = buildLlmsTxt();

  it('starts with the name and a summary', () => {
    expect(llms.startsWith('# SecureTools\n')).toBe(true);
    expect(llms).toContain('> Security tools for developers.');
  });

  it('lists live tool paths from the site registry', () => {
    expect(llms).toContain('https://www.securetools.dev/two-factor-auth');
    expect(llms).toContain('https://www.securetools.dev/password-generator');
    expect(llms).toContain('https://www.securetools.dev/password-strength-analyzer');
    expect(llms).toContain('https://www.securetools.dev/text-encryptor');
    expect(llms).toContain('https://www.securetools.dev/security-headers-checker');
    expect(llms).toContain('https://www.securetools.dev/random-data-generator');
  });

  it('points guides at /blog, not a fictional /guides route', () => {
    expect(llms).toContain('https://www.securetools.dev/blog');
    expect(llms).not.toContain('https://www.securetools.dev/guides');
  });

  it('lists sister sites under Related sites', () => {
    expect(llms).toContain('## Related sites');
    expect(llms).toContain('[ByteToolBox](https://www.bytetoolbox.com/)');
    expect(llms).toContain('[TextCraft](https://www.textcraft.dev/)');
  });
});

describe('buildRobotsTxt', () => {
  it('keeps a global allow and names search crawlers separately from training crawlers', () => {
    const robots = buildRobotsTxt({ allowTraining: true });

    expect(robots).toContain('User-agent: *\nAllow: /');
    expect(robots).toContain('Sitemap: https://www.securetools.dev/sitemap.xml');
    expect(robots).not.toMatch(/Crawl-delay/i);

    const searchIdx = robots.indexOf('# Search and discovery');
    const trainingIdx = robots.indexOf('# Training');
    expect(searchIdx).toBeGreaterThan(-1);
    expect(trainingIdx).toBeGreaterThan(searchIdx);

    const searchBlock = robots.slice(searchIdx, trainingIdx);
    const trainingBlock = robots.slice(trainingIdx);

    expect(searchBlock).toContain('User-agent: Googlebot\nAllow: /');
    expect(searchBlock).toContain('User-agent: OAI-SearchBot\nAllow: /');
    expect(searchBlock).toContain('User-agent: Claude-SearchBot\nAllow: /');
    expect(searchBlock).toContain('User-agent: Claude-User\nAllow: /');
    expect(searchBlock).not.toContain('GPTBot');
    expect(searchBlock).not.toContain('ClaudeBot');
    expect(searchBlock).not.toContain('Google-Extended');

    expect(trainingBlock).toContain('User-agent: GPTBot\nAllow: /');
    expect(trainingBlock).toContain('User-agent: ClaudeBot\nAllow: /');
    expect(trainingBlock).toContain('User-agent: Google-Extended\nAllow: /');
  });

  it('can opt training crawlers out without touching search crawlers', () => {
    const robots = buildRobotsTxt({ allowTraining: false });
    const trainingBlock = robots.slice(robots.indexOf('# Training'));

    expect(robots).toContain('User-agent: OAI-SearchBot\nAllow: /');
    expect(trainingBlock).toContain('User-agent: GPTBot\nDisallow: /');
    expect(trainingBlock).toContain('User-agent: ClaudeBot\nDisallow: /');
    expect(trainingBlock).toContain('User-agent: Google-Extended\nDisallow: /');
  });
});

describe('buildSitemap', () => {
  const urls = [...buildSitemap().matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

  it('lists the home page, six tools, the guide list and every guide once', () => {
    expect(urls).toHaveLength(1 + 6 + 1 + GUIDES.length);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls[0]).toBe('https://www.securetools.dev/');
  });

  it('leaves out the removed pages', () => {
    for (const path of ['about', 'privacy', 'terms', 'faq', 'comparisons']) {
      expect(urls).not.toContain(`https://www.securetools.dev/${path}`);
    }
  });
});
