import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { offlinePwaIntegration } from './src/lib/pwa/swIntegration';

const site =
  process.env.SITE_URL ||
  process.env.CF_PAGES_URL ||
  'https://slbbc.rafifmsn.com';

const VENDOR_MIME = {
  '.mjs': 'application/javascript; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.wasm': 'application/wasm',
  '.json': 'application/json; charset=utf-8',
  '.onnx': 'application/octet-stream',
  '.task': 'application/octet-stream',
  '.data': 'application/octet-stream',
};

function servePublicVendorPlugin() {
  return {
    name: 'slbbc-serve-public-vendor',
    configureServer(server) {
      const publicDir = join(process.cwd(), 'public');
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url?.split('?')[0];
        if (!rawUrl || !rawUrl.startsWith('/vendor/')) {
          return next();
        }
        const safeRel = normalize(rawUrl).replace(/^(\.\.[/\\])+/, '');
        const filePath = join(publicDir, safeRel);
        if (!filePath.startsWith(join(publicDir, 'vendor')) || !existsSync(filePath) || !statSync(filePath).isFile()) {
          return next();
        }
        const mime = VENDOR_MIME[extname(filePath)] ?? 'application/octet-stream';
        res.statusCode = 200;
        res.setHeader('Content-Type', mime);
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        createReadStream(filePath).pipe(res);
      });
    },
  };
}

export default defineConfig({
  site,
  output: 'static',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.endsWith('/404/') && !page.endsWith('/belajar/rekap/'),
    }),
    offlinePwaIntegration(),
  ],
  vite: {
    plugins: [servePublicVendorPlugin(), tailwindcss()],
  },
});
