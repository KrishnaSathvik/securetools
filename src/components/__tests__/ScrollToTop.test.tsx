import { fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { ScrollToTop } from '../ScrollToTop';

it('scrolls up on a page change but not on the first page', () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  render(
    <MemoryRouter initialEntries={['/blog/guide#section']}>
      <ScrollToTop />
      <Link to="/">Home</Link>
    </MemoryRouter>
  );
  expect(scrollTo).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Home'));
  expect(scrollTo).toHaveBeenCalledTimes(1);
});
