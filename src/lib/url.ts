export function url(path: string, base: string = import.meta.env.BASE_URL ?? '/'): string {
  if (/^[a-z]+:\/\//i.test(path)) return path;
  const b = base.endsWith('/') ? base : `${base}/`;
  const p = path.startsWith('/') ? path.slice(1) : path;
  return `${b}${p}`;
}
