import type { AstroIntegration } from 'astro';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

function walkDir(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const st = statSync(fullPath);
    if (st.isDirectory()) {
      results.push(...walkDir(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

function toPublicUrl(distDir: string, fullPath: string): string {
  const rel = relative(distDir, fullPath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'/index.html'.length)}`;
  return `/${rel}`;
}

export function offlinePwaIntegration(): AstroIntegration {
  return {
    name: 'slbbc-offline-pwa',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const distDir = fileURLToPath(dir);
        const allFiles = walkDir(distDir);

        const coreAssets: string[] = [];
        const mediaPipeAssets: string[] = [];
        const hash = createHash('sha256');

        for (const filePath of allFiles) {
          const rel = relative(distDir, filePath).replace(/\\/g, '/');
          if (
            rel === '_headers' ||
            rel === 'sw.js' ||
            rel === 'robots.txt' ||
            rel.startsWith('sitemap') ||
            rel === 'fonts/OFL.txt'
          ) {
            continue;
          }

          const url = toPublicUrl(distDir, filePath);
          if (rel.startsWith('vendor/piper/')) {
            continue;
          }
          if (rel.startsWith('vendor/mediapipe/')) {
            if (!rel.includes('nosimd')) {
              mediaPipeAssets.push(url);
            }
            continue;
          }

          coreAssets.push(url);
          if (
            rel.endsWith('.html') ||
            rel.endsWith('.js') ||
            rel.endsWith('.css') ||
            rel === 'manifest.webmanifest' ||
            rel === 'models/sibi-mlp.json'
          ) {
            hash.update(rel);
            hash.update(readFileSync(filePath));
          }
        }

        coreAssets.sort();
        mediaPipeAssets.sort();

        const version = hash.digest('hex').slice(0, 12);
        const swSource = `const CORE_CACHE = 'slbbc-core-${version}';
const MEDIAPIPE_CACHE = 'slbbc-mediapipe-v1';
const PIPER_CACHE = 'slbbc-piper-v1';
const CORE_ASSETS = ${JSON.stringify(coreAssets)};
const MEDIAPIPE_ASSETS = ${JSON.stringify(mediaPipeAssets)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE_CACHE)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CORE_CACHE && key !== MEDIAPIPE_CACHE && key !== PIPER_CACHE)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
      if (MEDIAPIPE_ASSETS.length > 0) {
        const mpCache = await caches.open(MEDIAPIPE_CACHE);
        await Promise.allSettled(
          MEDIAPIPE_ASSETS.map(async (url) => {
            const hit = await mpCache.match(url);
            if (!hit) await mpCache.add(url);
          }),
        );
      }
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/vendor/piper/')) {
    event.respondWith(
      caches.open(PIPER_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      }),
    );
    return;
  }

  if (url.pathname.startsWith('/vendor/mediapipe/')) {
    event.respondWith(
      caches.open(MEDIAPIPE_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      }),
    );
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CORE_CACHE).then((cache) => cache.put(url.pathname, copy));
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CORE_CACHE);
          return (
            (await cache.match(url.pathname, { ignoreSearch: true })) ||
            (await cache.match('/belajar')) ||
            (await cache.match('/'))
          );
        }),
    );
    return;
  }

  event.respondWith(
    caches.open(CORE_CACHE).then(async (cache) => {
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) cache.put(request, response.clone());
      return response;
    }),
  );
});
`;

        writeFileSync(join(distDir, 'sw.js'), swSource, 'utf-8');
      },
    },
  };
}
