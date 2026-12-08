import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Cloudflare Pages security headers', () => {
  it('public/_headers defines CSP, wasm-unsafe-eval, OpenRouter connect-src, nosniff, and camera=(self)', () => {
    const headersPath = resolve(process.cwd(), 'public/_headers');
    expect(existsSync(headersPath)).toBe(true);

    const content = readFileSync(headersPath, 'utf-8');
    expect(content).toContain('Content-Security-Policy:');
    expect(content).toContain("'wasm-unsafe-eval'");
    expect(content).toContain('https://openrouter.ai');
    expect(content).toContain('X-Content-Type-Options: nosniff');
    expect(content).toContain('Permissions-Policy: camera=(self)');
  });
});
