export const SITE_URL = 'https://www.securetools.dev';
export const SITE_NAME = 'SecureTools';

/** Date of the last real content change to the home and tool pages (sitemap lastmod). */
export const PAGES_UPDATED = '2026-12-25';

/** Per-route preview cards in /public/og. Other routes use the home page card. */
export const PAGE_OG_IMAGES: Record<string, string> = {
  '/': '/og-image.png',
  '/two-factor-auth': '/og/two-factor-auth.png',
  '/password-generator': '/og/password-generator.png',
  '/password-strength-analyzer': '/og/password-strength-analyzer.png',
  '/text-encryptor': '/og/text-encryptor.png',
  '/security-headers-checker': '/og/security-headers-checker.png',
  '/random-data-generator': '/og/random-data-generator.png',
};

export const OG_IMAGE_PATH = PAGE_OG_IMAGES['/'];
export const OG_IMAGE = `${SITE_URL}${OG_IMAGE_PATH}`;

export function ogImageForPath(path = '/'): string {
  return `${SITE_URL}${PAGE_OG_IMAGES[path] ?? OG_IMAGE_PATH}`;
}
