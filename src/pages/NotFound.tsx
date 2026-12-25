import { Link } from 'react-router-dom';
import { TOOLS } from '@/config/tools';
import { useHead } from '@/hooks/useHead';
import { notFoundHead } from '@/lib/head';

export default function NotFound() {
  useHead(notFoundHead);

  return (
    <>
      <p className="pt-12 font-mono text-primary sm:pt-20">404</p>
      <h1 className="mt-2 text-3xl sm:text-5xl">Page not found</h1>
      <p className="mt-3 text-muted sm:text-lg">
        The address may be mistyped, or the page was removed.{' '}
        <Link to="/" className="link">
          Go to the home page
        </Link>{' '}
        or open a tool.
      </p>
      <ul className="mt-8 grid max-w-3xl gap-x-10 gap-y-4 border-t pt-8 sm:grid-cols-2">
        {TOOLS.map((tool) => (
          <li key={tool.slug}>
            <Link to={tool.path} className="link font-medium">
              {tool.name}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
