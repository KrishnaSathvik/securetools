import { describe, expect, it } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, within } from '../../test/utils';
import { HOME_GUIDES, TOOLS } from '@/config/tools';
import { GUIDES } from '@/lib/guides';
import HomePage from '@/pages/Home';
import NotFound from '@/pages/NotFound';
import { Footer } from '../Footer';
import { Header } from '../Header';

describe('Header', () => {
  it('has the home link, Guides and the theme switch, and nothing else', async () => {
    render(<Header />);
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/', '/blog']);
    await userEvent.setup().click(screen.getByRole('button', { name: /light and dark/ }));
    expect(document.documentElement).toHaveClass('light');
    expect(localStorage.setItem).toHaveBeenCalledWith('securetools-ui-theme', 'light');
    document.documentElement.classList.remove('light');
  });
});

describe('Footer', () => {
  it('links to the two other sites only', () => {
    render(<Footer />);
    const links = within(screen.getByRole('navigation', { name: 'Related sites' })).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['https://www.bytetoolbox.com/', 'https://www.textcraft.dev/']);
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });
});

describe('Home and not found', () => {
  it('home opens every tool in one click', () => {
    render(<HomePage />);
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(hrefs.slice(0, TOOLS.length)).toEqual(TOOLS.map((t) => t.path));
  });
  it('home shows four guides and a link to all of them', () => {
    render(<HomePage />);
    const links = within(screen.getByRole('region', { name: 'Guides' })).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/blog', ...HOME_GUIDES.map((g) => `/blog/${g.slug}`)]);
    expect(HOME_GUIDES).toHaveLength(4);
    expect(links[0]).toHaveTextContent(`All ${GUIDES.length} guides`);
  });
  it('not found stays out of search and links to every tool', () => {
    render(<NotFound />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Page not found');
    for (const tool of TOOLS) expect(screen.getByRole('link', { name: tool.name })).toHaveAttribute('href', tool.path);
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });
});
