import { describe, it, expect } from 'vitest';
import { loadPage } from './helpers';

const page = loadPage('/projects/fantasynation/');

describe('FantasyNation page', () => {
  it('names the Warband comparison in the summary', () => {
    expect(page.querySelector('.sub')?.text).toContain('Mount & Blade');
  });

  it('has goal and ownership sections', () => {
    const h2s = page.querySelectorAll('.prose h2').map((h) => h.text.trim());
    expect(h2s).toContain('The goal');
    expect(h2s).toContain('What I own');
  });

  it('has three deep-dives with jump links', () => {
    expect(page.querySelectorAll('.dive').length).toBe(3);
    const toc = page.querySelectorAll('.toc a').map((a) => a.getAttribute('href'));
    expect(toc).toEqual(['#warband-ai', '#disengage', '#worlds']);
  });

  it('deep-dive 01 has beats, a diagram and a bar chart from observer data', () => {
    const dive = page.querySelector('#warband-ai');
    expect(dive?.querySelectorAll('.beat').length).toBe(3);
    expect(dive?.querySelector('figure svg[role="img"]')).not.toBeNull();
    const bars = dive?.querySelectorAll('.bars li') ?? [];
    expect(bars.length).toBe(7);
    expect(bars[0].text).toContain('Raid');
    expect(bars[0].text).toContain('45.5%');
  });

  it('the diagram has an accessible title', () => {
    expect(page.querySelector('#warband-ai svg title')?.text).toContain('Warband brain');
  });

  it('states that the game is not yet playable end to end', () => {
    expect(page.text).toContain('not yet playable end to end');
  });
});
