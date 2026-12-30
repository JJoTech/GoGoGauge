import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { name, site, path } = JSON.parse(readFileSync(`${root}/app/brand.json`, 'utf8'));

const manifest = JSON.stringify({
  id: `${path}/app/`,
  name,
  short_name: name,
  description: 'A GPS speedometer in km/h, mph, knots and m/s. No tracking.',
  start_url: `${path}/app/`,
  scope: `${path}/`,
  display: 'standalone',
  orientation: 'any',
  background_color: '#f9745f',
  theme_color: '#f9745f',
  icons: [
    { src: `${path}/icon-192.png`, sizes: '192x192', type: 'image/png' },
    { src: `${path}/icon-512.png`, sizes: '512x512', type: 'image/png' },
    { src: `${path}/icon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
});

export default {
  base: `${path}/`,
  build: { outDir: `${root}/dist`, emptyOutDir: true, assetsInlineLimit: 0, rollupOptions: { input: { main: `${root}/site/index.html`, missing: `${root}/site/404.html`, privacy: `${root}/site/privacy.html` } } },
  server: { fs: { allow: [root] } },
  plugins: [
    {
      name: 'brand',
      transformIndexHtml: (html) => html.replaceAll('__NAME__', name).replaceAll('__BASE__', path).replaceAll('__URL__', `${site}${path}/`),
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: manifest });
      },
    },
  ],
};
