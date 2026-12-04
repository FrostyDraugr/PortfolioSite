import { describe, it, expect } from 'vitest';
import { loadPage } from './helpers';

const page = loadPage('/about/');

describe('about page', () => {
  it('has the heading and role', () => {
    expect(page.querySelector('h1')?.text).toContain('About');
    expect(page.text).toContain('Technical Designer');
  });
  it('lists experience including Somatoform and Amplifier Studios', () => {
    const items = page.querySelectorAll('.timeline li').map((li) => li.text);
    expect(items.some((t) => t.includes('Somatoform'))).toBe(true);
    expect(items.some((t) => t.includes('Amplifier Studios'))).toBe(true);
    expect(items.some((t) => t.includes('Wanderword'))).toBe(true);
    expect(items.some((t) => t.includes('Floofcorp'))).toBe(true);
  });
  it('mentions the company and the ENnie', () => {
    expect(page.text).toContain('since 2019');
    expect(page.text).toContain('ENnie');
  });
  it('lists education', () => {
    expect(page.text).toContain('FutureGames');
    expect(page.text).toContain('Changemaker');
  });
});
