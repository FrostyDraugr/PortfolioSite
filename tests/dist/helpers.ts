import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';
import { url } from '../../src/lib/url';

// Base path the site was built with; normalised to start and end with a slash.
export const BASE = url('/', process.env.BASE_PATH ?? '/');

/** Expected href for a site path under the current base. */
export const href = (path: string): string => url(path, BASE);

export const DIST = join(process.cwd(), 'dist');

export function readDist(route: string): string {
  const clean = route.replace(/^\//, '');
  const file = clean.endsWith('.html') ? clean : join(clean, 'index.html');
  return readFileSync(join(DIST, file), 'utf8');
}

export function loadPage(route: string): HTMLElement {
  return parse(readDist(route));
}

export function allFiles(dir = DIST): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? allFiles(p) : [p];
  });
}
