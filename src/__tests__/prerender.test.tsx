import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { renderPages } from '../entry-server';

// Lets act() run the effects that fill the generators.
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const pages = await renderPages();

describe('finished pages', () => {
  let root: Root | undefined;
  afterEach(() => act(() => root?.unmount()));

  it.each(pages.map((page) => [page.path, page] as const))('%s has full text and is taken over without changes', (path, page) => {
    const problems: unknown[] = [];
    const error = vi.spyOn(console, 'error').mockImplementation((...args) => void problems.push(args));
    window.history.replaceState(null, '', path);
    const container = document.createElement('div');
    container.innerHTML = page.html;
    expect(container.querySelectorAll('h1')).toHaveLength(1);

    act(() => {
      root = hydrateRoot(
        container,
        <BrowserRouter>
          <App />
        </BrowserRouter>,
        { onRecoverableError: (e) => problems.push(e) }
      );
    });

    error.mockRestore();
    expect(problems).toEqual([]);
    expect(container.querySelector('main')?.textContent?.length).toBeGreaterThan(150);
  });
});
