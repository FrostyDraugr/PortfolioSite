import { describe, it, expect } from 'vitest';
import { statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadPage, readDist, DIST } from './helpers';

const LIMIT = 1.5 * 1024 * 1024;

function localAssetBytes(route: string): number {
  const page = loadPage(route);
  const refs = new Set<string>();
  for (const el of page.querySelectorAll('img[src], script[src], link[rel="stylesheet"][href], video[poster]')) {
    const ref = el.getAttribute('src') ?? el.getAttribute('href') ?? el.getAttribute('poster');
    if (ref && ref.startsWith('/')) refs.add(ref.split('?')[0]);
  }
  for (const img of page.querySelectorAll('img[srcset]')) {
    // the browser picks one candidate; count the largest as the worst case
    const cands = img.getAttribute('srcset')!.split(',').map((c) => c.trim().split(/\s+/)[0]);
    const last = cands[cands.length - 1];
    if (last?.startsWith('/')) { refs.delete(img.getAttribute('src') ?? ''); refs.add(last.split('?')[0]); }
  }
  let total = Buffer.byteLength(readDist(route));
  for (const r of refs) {
    const file = join(DIST, decodeURIComponent(r));
    if (existsSync(file)) total += statSync(file).size;
  }
  return total;
}

describe('page weight', () => {
  it('home page first load is at most 1.5 MB', () => {
    const bytes = localAssetBytes('/');
    expect(bytes, `${(bytes / 1024).toFixed(0)} KB`).toBeLessThanOrEqual(LIMIT);
  });
});
