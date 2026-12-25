import { lazy, useState, type ComponentType } from 'react';
import { matchPath } from 'react-router-dom';

interface Page {
  Component: ComponentType;
  preload: () => Promise<void>;
}

/**
 * A page that is loaded on demand. Once `preload` has run, it renders straight
 * away, which lets the build write full HTML and lets the browser take over
 * that HTML without a loading state in between.
 */
const page = (load: () => Promise<{ default: ComponentType }>): Page => {
  let loaded: ComponentType | undefined;
  const Lazy = lazy(load);
  const Component = () => {
    const [Current] = useState<ComponentType>(() => loaded ?? Lazy);
    return <Current />;
  };
  return {
    Component,
    preload: async () => {
      loaded = (await load()).default;
    },
  };
};

export interface AppRoute extends Page {
  path: string;
  /** Source file, used to find the matching script in the build. */
  source: string;
}

export const ROUTES: AppRoute[] = [
  { path: '/', source: 'src/pages/Home.tsx', ...page(() => import('./pages/Home')) },
  { path: '/two-factor-auth', source: 'src/pages/tools/TwoFactorAuth.tsx', ...page(() => import('./pages/tools/TwoFactorAuth')) },
  { path: '/password-generator', source: 'src/pages/tools/PasswordGenerator.tsx', ...page(() => import('./pages/tools/PasswordGenerator')) },
  { path: '/password-strength-analyzer', source: 'src/pages/tools/PasswordStrength.tsx', ...page(() => import('./pages/tools/PasswordStrength')) },
  { path: '/text-encryptor', source: 'src/pages/tools/TextEncryptor.tsx', ...page(() => import('./pages/tools/TextEncryptor')) },
  { path: '/security-headers-checker', source: 'src/pages/tools/SecurityHeaders.tsx', ...page(() => import('./pages/tools/SecurityHeaders')) },
  { path: '/random-data-generator', source: 'src/pages/tools/RandomData.tsx', ...page(() => import('./pages/tools/RandomData')) },
  { path: '/blog', source: 'src/pages/Guides.tsx', ...page(() => import('./pages/Guides')) },
  { path: '/blog/:slug', source: 'src/pages/GuidePage.tsx', ...page(() => import('./pages/GuidePage')) },
  { path: '*', source: 'src/pages/NotFound.tsx', ...page(() => import('./pages/NotFound')) },
];

export const matchRoute = (pathname: string): AppRoute =>
  ROUTES.find((route) => matchPath(route.path, pathname)) ?? ROUTES[ROUTES.length - 1];
