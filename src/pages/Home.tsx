import { Link } from 'react-router-dom';
import { Section } from '@/components/Section';
import { TOOLS } from '@/config/tools';
import { useHead } from '@/hooks/useHead';
import { homeHead } from '@/lib/head';

export default function HomePage() {
  useHead(homeHead);

  return (
    <>
      <h1 className="pt-8 text-3xl sm:pt-12 sm:text-5xl">Security tools that run in your browser</h1>
      <p className="mt-3 text-muted sm:text-lg">Pick a tool and use it. What you type stays on your device.</p>

      <ul className="mt-6 grid gap-px overflow-hidden rounded-md border border-control bg-line sm:mt-8 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => (
          <li key={tool.slug} className="flex">
            <Link
              to={tool.path}
              className="group flex w-full flex-col bg-background px-4 py-3.5 transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:outline-offset-[-4px] sm:p-5 lg:min-h-52"
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-lg font-semibold tracking-tight">{tool.name}</span>
                <span aria-hidden="true" className="text-primary group-hover:text-primary-foreground group-focus-visible:text-primary-foreground">
                  →
                </span>
              </span>
              <span className="mt-1 text-[0.9375rem] leading-snug text-muted group-hover:text-primary-foreground group-focus-visible:text-primary-foreground">
                {tool.summary}
              </span>
              <span
                aria-hidden="true"
                className="mt-auto hidden items-center gap-3 pt-5 font-mono text-[0.8125rem] leading-relaxed sm:flex"
              >
                <span className="whitespace-pre text-muted group-hover:text-primary-foreground group-focus-visible:text-primary-foreground">
                  {tool.sample.input.join('\n')}
                </span>
                <span className="text-primary group-hover:text-primary-foreground group-focus-visible:text-primary-foreground">→</span>
                <span className="whitespace-pre-line">{tool.sample.output.join('\n')}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-16">
        <Section title={<Link to="/blog" className="hover:underline">Guides</Link>} id="guides">
          <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
            {TOOLS.map((tool) => (
              <div key={tool.slug}>
                <h3 className="text-sm font-normal tracking-normal text-muted">{tool.name}</h3>
                <ul className="mt-2 space-y-2">
                  {tool.guides.map((guide) => (
                    <li key={guide.slug}>
                      <Link to={`/blog/${guide.slug}`} className="link">
                        {guide.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </>
  );
}
