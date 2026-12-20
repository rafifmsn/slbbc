import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const distDir = resolve(process.cwd(), 'dist');

function readDistHtml(relativePath: string): string {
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

describe('Built static pages', () => {
  it('landing page (/) includes verified NPSN, Akreditasi A, WhatsApp contact, and valid local images', () => {
    const html = readDistHtml('index.html');
    expect(html).toContain('20103058');
    expect(html).toContain('Akreditasi A');
    expect(html).toContain('0818-0797-3565');
    expect(html).toContain('SLB B-C Sumber Budi');
    assertNoBrokenLocalImages(html, '/');
  });

  it('SPMB page (/spmb) includes free school program details, WhatsApp contact, and valid local images', () => {
    const html = readDistHtml('spmb/index.html');
    expect(html).toContain('20103058');
    expect(html).toContain('0818-0797-3565');
    expect(html).toContain('Sekolah Swasta Gratis');
    assertNoBrokenLocalImages(html, '/spmb');
  });

  it('404 page (/404) renders mascot-404-zero and valid local images', () => {
    const html = readDistHtml('404.html');
    expect(html).toContain('mascot-404-zero.svg');
    assertNoBrokenLocalImages(html, '/404');
  });

  it('belajar hub (/belajar) lists all 3 active modules without SIBI Dasar and builds all module routes', () => {
    const hubHtml = readDistHtml('belajar/index.html');
    expect(hubHtml).toContain('/belajar/bahasa');
    expect(hubHtml).toContain('/belajar/numerasi');
    expect(hubHtml).toContain('/belajar/pengetahuan');
    expect(hubHtml).not.toContain('SIBI Dasar');
    assertNoBrokenLocalImages(hubHtml, '/belajar');

    expect(readDistHtml('belajar/bahasa/index.html')).toContain('Bahasa Indonesia');
    expect(readDistHtml('belajar/numerasi/index.html')).toContain('Numerasi Dasar');
    expect(readDistHtml('belajar/pengetahuan/index.html')).toContain('Pengetahuan Umum');
  });
});
