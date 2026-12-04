export type Status = 'alpha' | 'shipped' | 'school' | 'ongoing' | 'shelved';

const LABELS: Record<Status, string> = {
  alpha: 'EARLY ALPHA',
  shipped: 'SHIPPED',
  school: 'SCHOOL PROJECT',
  ongoing: 'ONGOING',
  shelved: 'ON ICE',
};

export function statusLabel(s: Status): string {
  return LABELS[s];
}

export interface ProjectLike {
  id: string;
  data: { order: number; featured: boolean; page: boolean };
}

export function sortProjects<T extends ProjectLike>(list: T[]): T[] {
  return [...list].sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

export function featuredProject<T extends ProjectLike>(list: T[]): T | undefined {
  return sortProjects(list).find((p) => p.data.featured);
}

export function gridProjects<T extends ProjectLike>(list: T[]): T[] {
  return sortProjects(list).filter((p) => !p.data.featured);
}

export function neighbours<T extends ProjectLike>(list: T[], id: string): { prev?: T; next?: T } {
  const pages = sortProjects(list).filter((p) => p.data.page);
  const i = pages.findIndex((p) => p.id === id);
  if (i === -1) return {};
  return { prev: pages[i - 1], next: pages[i + 1] };
}
