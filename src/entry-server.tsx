import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from './App';
import { projects } from './content/projects';
import { metaFor } from './lib/meta';

export const routes = ['/', ...projects.map((p) => `/work/${p.slug}`), '/404'];

export function render(url: string) {
  return { html: renderToString(<StaticRouter location={url}><App /></StaticRouter>), meta: metaFor(url) };
}
