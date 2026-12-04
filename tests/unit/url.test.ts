import { describe, it, expect } from 'vitest';
import { url } from '../../src/lib/url';

describe('url', () => {
  it('joins root base and path', () => {
    expect(url('/about/', '/')).toBe('/about/');
  });
  it('joins a sub-path base without double slashes', () => {
    expect(url('/about/', '/portfolio/')).toBe('/portfolio/about/');
    expect(url('about/', '/portfolio')).toBe('/portfolio/about/');
  });
  it('returns the base for the home path', () => {
    expect(url('/', '/portfolio/')).toBe('/portfolio/');
  });
  it('leaves absolute URLs alone', () => {
    expect(url('https://example.com/x', '/portfolio/')).toBe('https://example.com/x');
  });
});
