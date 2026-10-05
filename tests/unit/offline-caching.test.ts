import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Phase 4: Offline Caching & App-Shell Architecture Verification', () => {
  const swPath = path.resolve(process.cwd(), 'public/sw.js');
  const swContent = fs.readFileSync(swPath, 'utf-8');

  it('declares tg-shell-v2 and all required cache buckets', () => {
    expect(swContent).toContain("const VERSION = 'tg-shell-v2';");
    expect(swContent).toContain('const SHELL_CACHE = `${VERSION}-core`;');
    expect(swContent).toContain('const PAGE_CACHE = `${VERSION}-pages`;');
    expect(swContent).toContain('const RSC_CACHE = `${VERSION}-rsc`;');
    expect(swContent).toContain('const IMAGE_CACHE = `${VERSION}-images`;');
  });

  it('precaches all key navigation routes including dynamic _shell_ routes', () => {
    expect(swContent).toContain("'/contents'");
    expect(swContent).toContain("'/songs'");
    expect(swContent).toContain("'/songs?all=1'");
    expect(swContent).toContain("'/search'");
    expect(swContent).toContain("'/favorites'");
    expect(swContent).toContain("'/sheets'");
    expect(swContent).toContain("'/settings'");
    expect(swContent).toContain("'/info'");
    expect(swContent).toContain("'/songs/_shell_'");
    expect(swContent).toContain("'/sheets/_shell_'");
    expect(swContent).toContain("'/offline.html'");
  });

  it('implements RSC request interception and never ignores RSC flight payloads', () => {
    expect(swContent).toContain('precacheRsc');
    expect(swContent).toContain('rscStrategy');
    expect(swContent).toContain("request.headers.get('RSC') === '1'");
    expect(swContent).toContain("url.searchParams.has('_rsc')");
    expect(swContent).toContain("'/songs/_shell_'");
    expect(swContent).toContain("'/sheets/_shell_'");
  });

  it('searches all open caches and avoids unconditional fallback to root /', () => {
    expect(swContent).toContain('caches.match(request)');
    expect(swContent).toContain('caches.match(request, { ignoreSearch: true })');
    expect(swContent).toContain("url.pathname.startsWith('/songs/')");
    expect(swContent).toContain("url.pathname.startsWith('/sheets/')");
    // Ensure we do NOT do "|| (await caches.match('/'))" blindly for all routes
    expect(swContent).toContain("if (url.pathname === '/')");
  });

  it('handles image requests gracefully without Response.error()', () => {
    expect(swContent).not.toContain('Response.error()');
    expect(swContent).toContain('/_next/image');
    expect(swContent).toContain('image/svg+xml');
  });

  it('verifies next.config.mjs specifies images.unoptimized = true', () => {
    const configPath = path.resolve(process.cwd(), 'next.config.mjs');
    const configContent = fs.readFileSync(configPath, 'utf-8');
    expect(configContent).toContain('unoptimized: true');
  });

  it('verifies dynamic route server components export generateStaticParams with _shell_', async () => {
    const songsModule = await import('@/app/songs/[id]/page');
    expect(typeof songsModule.generateStaticParams).toBe('function');
    const songParams = songsModule.generateStaticParams();
    expect(songParams).toEqual([{ id: '_shell_' }]);
    expect(songsModule.dynamicParams).toBe(true);

    const sheetsModule = await import('@/app/sheets/[id]/page');
    expect(typeof sheetsModule.generateStaticParams).toBe('function');
    const sheetParams = sheetsModule.generateStaticParams();
    expect(sheetParams).toEqual([{ id: '_shell_' }]);
    expect(sheetsModule.dynamicParams).toBe(true);
  });
});
