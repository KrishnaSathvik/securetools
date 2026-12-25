import { SISTER_SITES } from '@/lib/sisterSites';

export const Footer = () => (
  <footer className="mt-20 border-t">
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 text-sm sm:px-6 md:flex-row md:items-start md:justify-between">
      <p className="max-w-sm text-muted">
        What you type into a tool stays in your browser. Visits are counted without cookies.
      </p>
      <nav aria-label="Related sites">
        <p className="text-muted">Also check</p>
        <ul className="mt-2 flex flex-col gap-2 sm:flex-row sm:gap-8">
          {SISTER_SITES.map((site) => (
            <li key={site.url}>
              <a href={site.url} target="_blank" rel="noopener" className="group inline-block py-1">
                <span className="link font-medium">{site.name}</span>
                <span className="sr-only"> (opens in a new tab)</span>
                <span className="block text-muted">{site.shortLabel}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </footer>
);
