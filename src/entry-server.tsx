import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';
import { TOOLS } from './config/tools';
import { GUIDES } from './lib/guides';
import { guideHead, guidesHead, homeHead, notFoundHead, renderHead, toolHead, type PageHead } from './lib/head';
import { matchRoute } from './routes';

export { buildLlmsTxt, buildRobotsTxt, buildSitemap } from './lib/discoveryFiles';

/** Every page the build writes. '/404' becomes the not-found page. */
const PAGES: { path: string; head: PageHead }[] = [
  { path: '/', head: homeHead },
  ...TOOLS.map((tool) => ({ path: tool.path, head: toolHead(tool) })),
  { path: '/blog', head: guidesHead },
  ...GUIDES.map((guide) => ({ path: guide.path, head: guideHead(guide) })),
  { path: '/404', head: notFoundHead },
];

export async function renderPages() {
  const rendered: { path: string; head: string; html: string; source: string }[] = [];
  for (const { path, head } of PAGES) {
    const route = matchRoute(path);
    await route.preload();
    rendered.push({
      path,
      source: route.source,
      head: renderHead(head),
      html: renderToString(
        <StaticRouter location={path}>
          <App />
        </StaticRouter>
      ),
    });
  }
  return rendered;
}
