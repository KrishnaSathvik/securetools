import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Section } from '@/components/Section';
import { TOOLS, type ToolConfig } from '@/config/tools';
import { useHead } from '@/hooks/useHead';
import type { PageHead } from '@/lib/head';

interface ToolPageProps {
  tool: ToolConfig;
  head: PageHead;
  /** The working part of the tool. */
  children: ReactNode;
}

/** Everything around a tool: heading, workspace, reference text, questions, guides and other tools. */
export const ToolPage = ({ tool, head, children }: ToolPageProps) => {
  useHead(head);

  return (
    <>
      <nav aria-label="Breadcrumb" className="pt-6 text-sm text-muted">
        <Link to="/" className="hover:text-foreground hover:underline">
          All tools
        </Link>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <span aria-current="page">{tool.name}</span>
      </nav>
      <h1 className="mt-3 text-3xl sm:text-4xl">{tool.heading ?? tool.name}</h1>
      <p className="mt-2 max-w-2xl text-muted">{tool.summary}</p>

      <div className="mt-6">{children}</div>

      <div className="mt-16">
        <Section title={tool.details.heading} id="details">
          <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            {tool.details.items.map((item) => (
              <div key={item.term}>
                <dt className="font-medium">{item.term}</dt>
                <dd className="mt-1 text-[0.9375rem] leading-relaxed text-muted">{item.text}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Common questions" id="questions">
          <div className="max-w-3xl space-y-7">
            {tool.faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="font-medium tracking-normal">{faq.question}</h3>
                <p className="mt-1 text-[0.9375rem] leading-relaxed text-muted">{faq.answer}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Guides" id="guides">
          <ul className="space-y-3">
            {tool.guides.map((guide) => (
              <li key={guide.slug}>
                <Link to={`/blog/${guide.slug}`} className="link">
                  {guide.title}
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Other tools" id="other-tools">
          <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {TOOLS.filter((other) => other.slug !== tool.slug).map((other) => (
              <li key={other.slug}>
                <Link to={other.path} className="link font-medium">
                  {other.name}
                </Link>
                <p className="mt-1 text-[0.9375rem] text-muted">{other.summary}</p>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  );
};
