import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';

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
