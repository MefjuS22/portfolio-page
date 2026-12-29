// Static site generation: renders <App /> to HTML and puts it into dist/index.html,
// so crawlers and no-JS visitors get the full page. The client then hydrates it (src/main.tsx).
// Runs after `vite build` (client) and `vite build --ssr` (server bundle in dist-server/).
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const serverDir = path.join(root, 'dist-server');
const placeholder = '<div id="root"></div>';

const { render } = await import(
  pathToFileURL(path.join(serverDir, 'entry-server.js')).href
);
const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');

if (!template.includes(placeholder)) {
  throw new Error(`dist/index.html has no ${placeholder} to fill`);
}

// Preload the Latin subset of the self-hosted font so text renders in Manrope on first paint.
const fonts = await fs.readdir(path.join(dist, 'assets'));
const latinFont = fonts.find((f) =>
  /^manrope-latin-wght-normal-.*\.woff2$/.test(f),
);
const fontPreload = latinFont
  ? `<link rel="preload" href="/portfolio-page/assets/${latinFont}" as="font" type="font/woff2" crossorigin />\n  </head>`
  : '</head>';

const html = template
  .replace('</head>', fontPreload)
  .replace(placeholder, `<div id="root">${await render()}</div>`);

await fs.writeFile(path.join(dist, 'index.html'), html);
// GitHub Pages serves 404.html for unknown paths; show the page instead of a blank 404.
await fs.writeFile(path.join(dist, '404.html'), html);
await fs.rm(serverDir, { recursive: true, force: true });

console.log('Prerendered dist/index.html and dist/404.html');
