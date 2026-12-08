import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { dismissAllToasts } from '@/hooks/use-toast';

export function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    // A toast from the previous page (e.g. "Password copied") shouldn't follow you around.
    dismissAllToasts();
  }, [pathname]);

  return null;
}
