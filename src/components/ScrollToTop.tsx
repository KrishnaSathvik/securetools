import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/** Start at the top after moving to another page inside the app. */
export const ScrollToTop = () => {
  const { pathname } = useLocation();
  const shown = useRef(pathname);

  useEffect(() => {
    // Leave the first page alone, so that a link to a section lands on that section.
    if (shown.current === pathname) return;
    shown.current = pathname;
    history.scrollRestoration = 'manual';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
};
