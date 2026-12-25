import { SISTER_SITES } from '@/lib/sisterSites';

export const Footer = () => (
  <footer className="mt-20 border-t">
    <nav
      aria-label="Related sites"
      className="mx-auto flex max-w-6xl flex-col gap-x-10 gap-y-2 px-4 py-8 text-sm sm:flex-row sm:items-baseline sm:px-6"
    >
      <p className="text-muted">Also check</p>
      <ul className="flex gap-x-10">
        {SISTER_SITES.map((site) => (
          <li key={site.url}>
            <a href={site.url} target="_blank" rel="noopener" className="group block py-1">
              <span className="link font-medium">{site.name}</span>
              <span className="sr-only"> (opens in a new tab)</span>
              <span className="block text-muted">{site.shortLabel}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  </footer>
);
