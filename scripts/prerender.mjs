/**
 * Runs after `vite build` and `vite build --ssr`. Writes one finished HTML file
 * per page, plus 404.html, sitemap.xml, robots.txt and llms.txt.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const server = await import(pathToFileURL(join(root, 'dist-ssr/entry-server.js')).href);
const template = await readFile(join(dist, 'index.html'), 'utf8');
const manifest = JSON.parse(await readFile(join(dist, '.vite/manifest.json'), 'utf8'));

// The security policy allows the inline theme script by its hash, so both have to match.
const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(template)?.[1] ?? '';
const scriptHash = `'sha256-${createHash('sha256').update(inlineScript).digest('base64')}'`;
if (!(await readFile(join(root, 'vercel.json'), 'utf8')).includes(scriptHash)) {
  throw new Error(`The theme script in index.html changed. Put ${scriptHash} into script-src in vercel.json.`);
}

/** Scripts that a page needs on top of the entry script. */
const scriptsFor = (source) => {
  const files = new Set();
  const visit = (key) => {
    const chunk = manifest[key];
    if (!chunk || chunk.isEntry || files.has(chunk.file)) return;
    files.add(chunk.file);
    chunk.imports?.forEach(visit);
  };
  visit(source);
  return [...files];
};

const write = async (file, content) => {
  const target = join(dist, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content);
};

const fill = (html, marker, value) => {
  if (!html.includes(marker)) throw new Error(`index.html has no ${marker}`);
  return html.replace(marker, () => value);
};

// Fetch the two Latin fonts early so text doesn't change shape while the page loads.
const fonts = Object.values(manifest)
  .flatMap((chunk) => chunk.assets ?? [])
  .filter((file) => /geist(-mono)?-latin-wght-normal/.test(file));
const fontLinks = [...new Set(fonts)].map(
  (file) => `<link rel="preload" as="font" type="font/woff2" href="/${file}" crossorigin />`
);
if (fontLinks.length !== 2) throw new Error(`Expected two Latin fonts, found ${fontLinks.length}`);

const pages = await server.renderPages();
for (const page of pages) {
  const scripts = scriptsFor(page.source);
  if (scripts.length === 0) throw new Error(`No script found for ${page.source}`);
  const preloads = scripts.map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`);
  let html = fill(template, '<!--page-head-->', [page.head, ...fontLinks, ...preloads].join('\n    '));
  html = fill(html, '<!--page-body-->', page.html);
  await write(page.path === '/404' ? '404.html' : join(page.path, 'index.html'), html);
}

await write('sitemap.xml', server.buildSitemap());
await write('robots.txt', server.buildRobotsTxt());
await write('llms.txt', server.buildLlmsTxt());
await rm(join(dist, '.vite'), { recursive: true });
await rm(join(root, 'dist-ssr'), { recursive: true });
console.log(`Wrote ${pages.length} pages`);
