import { describe, it, expect } from 'vitest';
import { loadPage, href } from './helpers';

const home = loadPage('/');

describe('home page', () => {
  it('shows the role and headline', () => {
    expect(home.querySelector('.hero .kicker')?.text).toContain('Technical Designer');
    const h1 = home.querySelector('h1');
    expect(h1?.text.replace(/\s+/g, ' ').trim()).toBe('From tabletop campaigns to generated worlds.');
    expect(h1?.querySelector('em')?.text).toBe('generated worlds');
  });

  it('shows the intro line exactly', () => {
    expect(home.querySelector('.lede')?.text.trim()).toBe(
      'I design fun, readable and tunable systems in Unreal, Unity and custom engines. Shipped on smart speakers and mobile.',
    );
  });

  it('shows the ENnie award with the official spelling', () => {
    const seal = home.querySelector('.seal');
    expect(seal?.text).toContain('ENnie Awards 2023');
    expect(seal?.text).toContain('Best Organized Play');
    expect(home.text).not.toContain('ENNIE');
  });

  it('shows three Now items', () => {
    expect(home.querySelectorAll('.now li').length).toBe(3);
    expect(home.querySelector('.now')?.text).toContain('Founder, since 2019');
  });

  it('features FantasyNation with an alpha badge', () => {
    const feat = home.querySelector('.featured');
    expect(feat?.querySelector('h3')?.text).toBe('FantasyNation');
    expect(feat?.text).toContain('EARLY ALPHA');
    expect(feat?.querySelector('a')?.getAttribute('href')).toBe(href('/projects/fantasynation/'));
  });

  it('lists six grid projects in order', () => {
    const titles = home.querySelectorAll('#projects .card h3').map((h) => h.text.trim());
    expect(titles).toEqual([
      'Radiant Elusion',
      'Vaettir',
      "Bard's Tale: Warlocks of Largefearn",
      'Pathfinder: Shardfall',
      'Super Enucleation 3D PLUS',
      'Under the Cover of Stars',
    ]);
  });

  it('links Radiant Elusion only to external stores', () => {
    const card = home.querySelectorAll('#projects .card')[0];
    const hrefs = card.querySelectorAll('a').map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('https://store.steampowered.com/app/3021220/');
    expect(hrefs.some((h) => h?.startsWith(href('/projects/')))).toBe(false);
  });

  it('hides the CV link while no public CV exists', () => {
    expect(home.querySelector('a[href$="cv.pdf"]')).toBeNull();
  });
});
