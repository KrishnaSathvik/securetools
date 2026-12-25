import { Link } from 'react-router-dom';
import { Section } from '@/components/Section';
import { TOOLS } from '@/config/tools';
import { useHead } from '@/hooks/useHead';
import { getGuide } from '@/lib/guides';
import { guidesHead } from '@/lib/head';

export default function GuidesPage() {
  useHead(guidesHead);

  return (
    <>
      <h1 className="pt-8 text-3xl sm:pt-12 sm:text-5xl">Guides</h1>
      <p className="mt-3 max-w-2xl text-muted sm:text-lg">
        How 2FA, passwords, encryption and security headers work, with examples and code you can copy.
      </p>
      <div className="mt-10">
        {TOOLS.map((tool) => (
          <Section key={tool.slug} title={tool.name} id={tool.slug}>
            <ul className="space-y-7">
              {tool.guides.map(({ slug }) => {
                const guide = getGuide(slug)!;
                return (
                  <li key={slug}>
                    <h3 className="text-lg">
                      <Link to={guide.path} className="link">
                        {guide.title}
                      </Link>
                    </h3>
                    <p className="mt-1.5 max-w-2xl text-[0.9375rem] leading-relaxed text-muted">{guide.description}</p>
                    <p className="mt-1.5 text-sm text-muted">{guide.minutes} min read</p>
                  </li>
                );
              })}
            </ul>
          </Section>
        ))}
      </div>
    </>
  );
}
