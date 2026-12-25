import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { GUIDE_COUNT, HOME_GUIDES, TOOLS } from '@/config/tools';
import { useHead } from '@/hooks/useHead';
import { homeHead } from '@/lib/head';

const GRID = 'grid gap-px overflow-hidden rounded-md border border-control bg-line';
const CELL =
  'group flex w-full flex-col bg-background px-4 py-3.5 transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:outline-offset-[-4px] sm:p-5';

const CellHeading = ({ children }: { children: ReactNode }) => (
  <span className="flex items-baseline justify-between gap-3">
    <span className="text-balance text-lg font-semibold tracking-tight">{children}</span>
    <span aria-hidden="true" className="text-primary group-hover:text-primary-foreground group-focus-visible:text-primary-foreground">
      →
    </span>
  </span>
);

const CellText = ({ children }: { children: ReactNode }) => (
  <span className="mt-1 text-[0.9375rem] leading-snug text-muted group-hover:text-primary-foreground group-focus-visible:text-primary-foreground">
    {children}
  </span>
);

export default function HomePage() {
  useHead(homeHead);

  return (
    <>
      <h1 className="pt-8 text-3xl sm:pt-12 sm:text-5xl">Security tools that run in your browser</h1>
      <p className="mt-3 text-muted sm:text-lg">Pick a tool and use it. What you type stays on your device.</p>

      <ul className={`mt-6 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3 ${GRID}`}>
        {TOOLS.map((tool) => (
          <li key={tool.slug} className="flex">
            <Link to={tool.path} className={CELL}>
              <CellHeading>{tool.name}</CellHeading>
              <CellText>{tool.summary}</CellText>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-14 sm:mt-16" aria-labelledby="guides">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="guides" className="text-xl sm:text-2xl">
            Guides
          </h2>
          <Link to="/blog" className="link">
            All {GUIDE_COUNT} guides
          </Link>
        </div>
        <ul className={`mt-4 sm:grid-cols-2 ${GRID}`}>
          {HOME_GUIDES.map((guide) => (
            <li key={guide.slug} className="flex">
              <Link to={`/blog/${guide.slug}`} className={CELL}>
                <CellHeading>{guide.title}</CellHeading>
                <CellText>{guide.summary}</CellText>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
