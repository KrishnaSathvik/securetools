import { useMemo, type MouseEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getTool } from '@/config/tools';
import { useHead } from '@/hooks/useHead';
import { formatDate, getGuide, type Guide } from '@/lib/guides';
import { guideHead } from '@/lib/head';
import { renderBlogMarkdown, slugify } from '@/lib/renderBlogMarkdown';
import NotFound from '@/pages/NotFound';

const headings = (body: string) =>
  body
    .replace(/```[\s\S]*?```/g, '')
    .split('\n')
    .filter((line) => line.startsWith('## '))
    .map((line) => line.slice(3).replace(/`/g, ''));

const Article = ({ guide }: { guide: Guide }) => {
  const navigate = useNavigate();
  const head = useMemo(() => guideHead(guide), [guide]);
  const html = useMemo(() => renderBlogMarkdown(guide.body), [guide]);
  useHead(head);
  const tool = getTool(guide.tool);

  // Links inside the text are plain HTML. Open the ones to this site without a full reload.
  const followLink = (event: MouseEvent) => {
    const link = (event.target as Element).closest('a');
    const href = link?.getAttribute('href');
    if (!href?.startsWith('/') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigate(href);
  };

  return (
    <div className="grid gap-x-14 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <article className="min-w-0 max-w-[44rem]">
        <nav aria-label="Breadcrumb" className="pt-6 text-sm text-muted">
          <Link to="/blog" className="hover:text-foreground hover:underline">
            Guides
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span>{tool.name}</span>
        </nav>
        <h1 className="mt-3 text-3xl leading-tight sm:text-[2.75rem]">{guide.title}</h1>
        <p className="mt-3 text-sm text-muted">
          Updated <time dateTime={guide.updated}>{formatDate(guide.updated)}</time>, {guide.minutes} min read
        </p>
        <div className="guide mt-8" onClick={followLink} dangerouslySetInnerHTML={{ __html: html }} />

        <aside className="mt-14 border-t pt-8">
          <h2 className="text-xl">Keep reading</h2>
          <ul className="mt-4 space-y-3">
            {guide.related.map((slug) => {
              const related = getGuide(slug);
              return (
                related && (
                  <li key={slug}>
                    <Link to={related.path} className="link">
                      {related.title}
                    </Link>
                  </li>
                )
              );
            })}
          </ul>
        </aside>
      </article>

      <aside className="mt-10 lg:mt-0 lg:pt-14">
        <div className="lg:sticky lg:top-8">
          <Link
            to={tool.path}
            className="block rounded-md border border-control p-4 transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <span className="flex justify-between gap-2 font-semibold">
              {tool.name}
              <span aria-hidden="true">→</span>
            </span>
            <span className="mt-1 block text-sm leading-snug">{tool.summary}</span>
          </Link>
          <nav aria-label="On this page" className="mt-8 hidden text-sm lg:block">
            <p className="font-medium">On this page</p>
            <ul className="mt-3 space-y-2.5 text-muted">
              {headings(guide.body).map((heading) => (
                <li key={heading}>
                  <a href={`#${slugify(heading)}`} className="hover:text-foreground hover:underline">
                    {heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>
    </div>
  );
};

export default function GuidePage() {
  const guide = getGuide(useParams().slug);
  return guide ? <Article key={guide.slug} guide={guide} /> : <NotFound />;
}
