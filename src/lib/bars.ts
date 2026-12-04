export interface BarRow { label: string; value: number }

export function scaleBars(rows: BarRow[]): (BarRow & { width: number })[] {
  const max = Math.max(0, ...rows.map((r) => r.value));
  return rows.map((r) => ({ ...r, width: max === 0 ? 0 : (r.value / max) * 100 }));
}
