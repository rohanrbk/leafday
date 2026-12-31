// Packs the app, its styles and fonts into one HTML file:
//   node build-offline.mjs <esbuild module> <font dir> <out.html>
// or, given a folder, into an installable site with a service worker (icons come from pwa/):
//   node build-offline.mjs <esbuild module> <font dir> <out folder>
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [, , mod, fonts, out] = process.argv, here = new URL('.', import.meta.url).pathname;
const { buildSync } = (await import(mod)).default;
const js = buildSync({ entryPoints: [here + 'js/app.js'], bundle: true, format: 'iife', target: 'es2022', write: false, charset: 'utf8' }).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const face = (f, range) => `@font-face{font-family:Inter;font-weight:400 700;src:url(data:font/woff2;base64,${readFileSync(fonts + '/' + f).toString('base64')}) format("woff2");unicode-range:${range}}`;
const css = [face('latin.woff2', 'U+0000-00FF,U+2000-206F,U+2212'), face('rupee.woff2', 'U+20B9'), ...['base', 'screens', 'plan'].map(n => readFileSync(`${here}css/${n}.css`, 'utf8'))].join('\n');
const logo = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#0d3626"/><path d="M19 31C9 27 6 19 7 11c9 1 14 8 12 20Z" fill="#dff3b4"/><path d="M20 31c-1-10 3-18 13-20 1 11-4 18-13 20Z" fill="#a5dc6d"/></svg>');
const html = readFileSync(here + 'index.html', 'utf8')
  .replace(/<link rel="(preconnect|stylesheet)"[^>]*>\n/g, '').replace(/<meta name="claude:search"[^>]*>\n/, `<meta name="theme-color" content="#fcfcfc">\n<link rel="icon" href="${logo}">\n`)
  .replace('</head>', () => `<style>\n${css}</style>\n</head>`)
  .replace(/<script type="module"[^>]*><\/script>/, () => `<script>window.LEAFDAY_OFFLINE=true;\n${js}</script>`);
if (out.endsWith('.html')) writeFileSync(out, html);
else {
  const icons = ['icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-mask.png'];
  mkdirSync(out, { recursive: true }); icons.forEach(f => copyFileSync(`${here}pwa/${f}`, `${out}/${f}`));
  const page = html.replace('width=device-width,initial-scale=1', 'width=device-width,initial-scale=1,viewport-fit=cover')
    .replace('window.LEAFDAY_OFFLINE=true;', 'window.LEAFDAY_OFFLINE=window.LEAFDAY_PWA=true;')
    .replace('</title>', () => `</title>\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Leafday">\n<meta name="robots" content="noindex">`);
  writeFileSync(out + '/index.html', page); writeFileSync(out + '/.nojekyll', '');
  writeFileSync(out + '/manifest.webmanifest', JSON.stringify({ name: 'Leafday', short_name: 'Leafday', description: 'Daily expense tracker', id: './', start_url: './', scope: './', display: 'standalone', background_color: '#fcfcfc', theme_color: '#fcfcfc',
    icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2));
  const v = createHash('sha256').update(page).digest('hex').slice(0, 10);
  writeFileSync(out + '/sw.js', readFileSync(here + 'pwa/sw.js', 'utf8').replace('VERSION', v));
}
console.log((html.length / 1024).toFixed(0) + ' KB', /https?:\/\/(?!www\.w3\.org)/.test(html) ? 'HAS REMOTE LINKS' : 'no remote links');
