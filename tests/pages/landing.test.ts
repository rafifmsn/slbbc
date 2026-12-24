import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const distDir = resolve(process.cwd(), 'dist');

function readDistFile(relativePath: string): string {
  const fullPath = resolve(distDir, relativePath);
  expect(existsSync(fullPath), `Expected built file ${relativePath} to exist`).toBe(true);
  return readFileSync(fullPath, 'utf-8');
}

function assertNoBrokenLocalImages(html: string, pageLabel: string): void {
  const imgSrcMatches = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  expect(imgSrcMatches.length, `Expected images on ${pageLabel}`).toBeGreaterThan(0);

  for (const src of imgSrcMatches) {
    if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
      continue;
    }
    const cleanPath = src.split('?')[0].replace(/^\//, '');
    const assetPath = resolve(distDir, cleanPath);
    expect(existsSync(assetPath), `Broken local image ${src} referenced on ${pageLabel}`).toBe(true);
  }
}

describe('Built static pages & PWA offline artifacts', () => {
  it('landing page (/) includes verified NPSN, Akreditasi A, WhatsApp contact, self-hosted Lexend, and valid local images', () => {
    const html = readDistFile('index.html');
    expect(html).toContain('20103058');
    expect(html).toContain('Akreditasi A');
    expect(html).toContain('0818-0797-3565');
    expect(html).toContain('SLB B-C Sumber Budi');
    expect(html).toContain('/fonts/lexend-variable.ttf');
    expect(html).not.toContain('fonts.googleapis.com');
    assertNoBrokenLocalImages(html, '/');
  });

  it('SPMB page (/spmb) includes free school program details, WhatsApp contact, and valid local images', () => {
    const html = readDistFile('spmb/index.html');
    expect(html).toContain('20103058');
    expect(html).toContain('0818-0797-3565');
    expect(html).toContain('Sekolah Swasta Gratis');
    assertNoBrokenLocalImages(html, '/spmb');
  });

  it('404 page (/404) renders mascot-404-zero and valid local images', () => {
    const html = readDistFile('404.html');
    expect(html).toContain('mascot-404-zero.svg');
    assertNoBrokenLocalImages(html, '/404');
  });

  it('belajar hub (/belajar) omits redundant badges and Mulberry footer, links /belajar/rekap, and builds all module routes', () => {
    const hubHtml = readDistFile('belajar/index.html');
    expect(hubHtml).toContain('/belajar/bahasa');
    expect(hubHtml).toContain('/belajar/numerasi');
    expect(hubHtml).toContain('/belajar/pengetahuan');
    expect(hubHtml).toContain('/belajar/rekap');
    expect(hubHtml).not.toContain('SIBI Dasar');
    expect(hubHtml).not.toContain('Aktif · 3 Level');
    expect(hubHtml).not.toContain('mulberrysymbols.org');
    assertNoBrokenLocalImages(hubHtml, '/belajar');

    expect(readDistFile('belajar/bahasa/index.html')).toContain('Bahasa Indonesia');
    expect(readDistFile('belajar/numerasi/index.html')).toContain('Numerasi Dasar');
    expect(readDistFile('belajar/pengetahuan/index.html')).toContain('Pengetahuan Umum');
    expect(readDistFile('belajar/rekap/index.html')).toContain('Rekap Latihan');
  });

  it('emits offline PWA manifest, build-hashed sw.js, self-hosted Lexend font, and self-hosted MediaPipe runtime', () => {
    const manifest = JSON.parse(readDistFile('manifest.webmanifest')) as { name: string; start_url: string };
    expect(manifest.name).toBe('SLB B-C Sumber Budi');
    expect(manifest.start_url).toBe('/belajar');

    const sw = readDistFile('sw.js');
    expect(sw).toContain('/belajar/bahasa');
    expect(sw).toContain('/fonts/lexend-variable.ttf');
    expect(sw).toContain('/vendor/mediapipe/hand_landmarker.task');
    expect(sw).toContain('slbbc-piper-v1');
    expect(sw).toContain('ignoreSearch: true');
    expect(sw).not.toContain('"/vendor/piper/id_ID-news_tts-medium-q8.onnx"');

    expect(existsSync(resolve(distDir, 'fonts/lexend-variable.ttf'))).toBe(true);
    expect(existsSync(resolve(distDir, 'vendor/mediapipe/vision_bundle.mjs'))).toBe(true);
    expect(existsSync(resolve(distDir, 'vendor/mediapipe/hand_landmarker.task'))).toBe(true);
    expect(existsSync(resolve(distDir, 'vendor/piper/id_ID-news_tts-medium-q8.onnx'))).toBe(true);
    expect(existsSync(resolve(distDir, 'vendor/piper/id_ID-news_tts-medium-q8.onnx.json'))).toBe(true);
    expect(existsSync(resolve(distDir, 'vendor/piper/ort.wasm.min.mjs'))).toBe(true);
    expect(existsSync(resolve(distDir, 'vendor/piper/piper_phonemize.mjs'))).toBe(true);
  });
});
