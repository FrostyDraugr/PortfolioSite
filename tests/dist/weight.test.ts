import { describe, it, expect } from 'vitest';
import { statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadPage, readDist, BASE, DIST } from './helpers';

const LIMIT = 1.5 * 1024 * 1024;
const FLOOR = 20 * 1024;

// Turn a built URL into a path inside dist, or null for external URLs.
function toLocal(ref: string): string | null {
  const clean = ref.split('?')[0].split('#')[0];
  if (!clean.startsWith('/') || clean.startsWith('//')) return null;
  if (!clean.startsWith(BASE)) return null;
  return decodeURIComponent(clean.slice(BASE.length));
}

function localAssetBytes(route: string): number {
  const page = loadPage(route);
  const refs = new Set<string>();
  for (const el of page.querySelectorAll('img[src], script[src], link[rel="stylesheet"][href], video[poster]')) {
    const ref = el.getAttribute('src') ?? el.getAttribute('href') ?? el.getAttribute('poster');
    const local = ref ? toLocal(ref) : null;
    if (local) refs.add(local);
  }
  for (const img of page.querySelectorAll('img[srcset]')) {
    // the browser picks one candidate; count the largest as the worst case
    const cands = img.getAttribute('srcset')!.split(',').map((c) => c.trim().split(/\s+/)[0]);
    const last = cands[cands.length - 1];
    const local = last ? toLocal(last) : null;
    if (local) {
      const src = img.getAttribute('src');
      const srcLocal = src ? toLocal(src) : null;
      if (srcLocal) refs.delete(srcLocal);
      refs.add(local);
    }
  }
  let total = Buffer.byteLength(readDist(route));
  for (const r of refs) {
    const file = join(DIST, r);
    if (!existsSync(file)) throw new Error(`referenced asset missing from dist: ${r}`);
    total += statSync(file).size;
  }
  return total;
}

describe('page weight', () => {
  it('home page first load is at most 1.5 MB', () => {
    const bytes = localAssetBytes('/');
    expect(bytes, `${(bytes / 1024).toFixed(0)} KB`).toBeLessThanOrEqual(LIMIT);
    expect(bytes, 'suspiciously small: assets probably not resolved').toBeGreaterThan(FLOOR);
  });
});
