export type Status = 'pending' | 'redact' | 'keep';
export interface Decidable { id: number; kind: string; status: Status }

/** Returns a new list, so the old one can be kept for undo. */
export function setStatus<T extends Decidable>(list: T[], ids: number[], status: Status): T[] {
  return list.map((f) => (ids.includes(f.id) ? { ...f, status } : f));
}

export const pendingIds = (list: Decidable[]) => list.filter((f) => f.status === 'pending').map((f) => f.id);

/** Labels such as "2 emails". Counts only, never values. */
export function summary(list: Decidable[]): string[] {
  const counts = new Map<string, number>();
  for (const f of list) counts.set(f.kind, (counts.get(f.kind) ?? 0) + 1);
  return [...counts].map(([kind, n]) => `${n} ${kind}${n === 1 ? '' : 's'}`);
}
