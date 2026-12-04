import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadPage, href, DIST } from './helpers';

const PAGES = ['fantasynation', 'vaettir', 'bards-tale', 'shardfall', 'super-enucleation', 'under-the-cover-of-stars'];
const FACTS = ['Role', 'Team', 'Timeline', 'Tech', 'Platform', 'Status'];

describe('project pages', () => {
  it('Radiant Elusion has no page', () => {
    expect(existsSync(join(DIST, 'projects/radiant-elusion/index.html'))).toBe(false);
  });

  it.each(PAGES)('%s has a title, badge, hero and full facts box', (slug) => {
    const page = loadPage(`/projects/${slug}/`);
    expect(page.querySelector('h1')?.text.length).toBeGreaterThan(0);
    expect(page.querySelector('.badge')?.text.length).toBeGreaterThan(0);
    expect(page.querySelector('.hero-media')).not.toBeNull();
    const labels = page.querySelectorAll('.facts dt').map((d) => d.text.trim());
    for (const f of FACTS) expect(labels).toContain(f);
  });

  it('Bard\'s Tale uses a click-to-load YouTube facade, no iframe up front', () => {
    const page = loadPage('/projects/bards-tale/');
    expect(page.querySelector('iframe')).toBeNull();
    const btn = page.querySelector('button.yt');
    expect(btn?.getAttribute('data-embed')).toBe('https://www.youtube-nocookie.com/embed/1lyBlmm2roU?autoplay=1&rel=0');
  });

  it('prev/next skip pages that do not exist', () => {
    const page = loadPage('/projects/vaettir/');
    expect(page.querySelector('.pnav .prev')?.getAttribute('href')).toBe(href('/projects/fantasynation/'));
    expect(page.querySelector('.pnav .next')?.getAttribute('href')).toBe(href('/projects/bards-tale/'));
  });

  it('FantasyNation facts include scope and the AI disclosure', () => {
    const page = loadPage('/projects/fantasynation/');
    const labels = page.querySelectorAll('.facts dt').map((d) => d.text.trim());
    expect(labels).toContain('Scope');
    expect(labels).toContain('Built with');
  });
});
