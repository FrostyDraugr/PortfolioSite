import { describe, it, expect } from 'vitest';
import { sortProjects, featuredProject, gridProjects, neighbours, statusLabel } from '../../src/lib/projects';

const p = (id: string, order: number, featured = false, page = true) => ({ id, data: { order, featured, page } });
const list = [p('c', 2), p('a', 0, true), p('re', 1, false, false), p('b', 2), p('d', 3)];

describe('projects', () => {
  it('sorts by order then id', () => {
    expect(sortProjects(list).map((x) => x.id)).toEqual(['a', 're', 'b', 'c', 'd']);
  });
  it('finds the featured project', () => {
    expect(featuredProject(list)?.id).toBe('a');
  });
  it('grid excludes the featured project', () => {
    expect(gridProjects(list).map((x) => x.id)).toEqual(['re', 'b', 'c', 'd']);
  });
  it('neighbours skip projects without a page', () => {
    const n = neighbours(list, 'b');
    expect(n.prev?.id).toBe('a');
    expect(n.next?.id).toBe('c');
  });
  it('first and last have one neighbour', () => {
    expect(neighbours(list, 'a').prev).toBeUndefined();
    expect(neighbours(list, 'd').next).toBeUndefined();
  });
  it('labels statuses', () => {
    expect(statusLabel('alpha')).toBe('EARLY ALPHA');
    expect(statusLabel('shipped')).toBe('SHIPPED');
    expect(statusLabel('school')).toBe('SCHOOL PROJECT');
    expect(statusLabel('ongoing')).toBe('ONGOING');
    expect(statusLabel('shelved')).toBe('ON ICE');
  });
});
