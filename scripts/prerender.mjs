// Renders every route to static HTML so pages are readable before JavaScript loads.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const { render, routes } = await import('../.ssr/entry-server.js');
const template = await readFile('dist/index.html', 'utf8');
// Loading the main font early stops headings from re-wrapping when it arrives.
const font = (await readdir('dist/assets')).find((f) => /^archivo-latin-wdth-normal.*\.woff2$/.test(f));
if (!font) throw new Error('Main font not found in dist/assets');
const site = 'https://premanshu.netlify.app';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

for (const route of routes) {
  const { html, meta } = render(route);
  const url = site + meta.path;
  const head = [
    `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />`,
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    route === '/404' ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${site}/social.jpg" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ');
  const file = route === '/' ? 'dist/index.html' : route === '/404' ? 'dist/404.html' : join('dist', `${route}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, template.replace('<!--head-->', () => head).replace('<!--app-->', () => html));
}

const pages = routes.filter((r) => r !== '/404').map((r) => `  <url><loc>${site}${r}</loc></url>`).join('\n');
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
await rm('.ssr', { recursive: true, force: true });
console.log(`Prerendered ${routes.length} pages`);
