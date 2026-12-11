import { itemInfo, trackById } from "@/content/curriculum";

export interface ProgressLike {
  item_id: string;
  best_score: number;
  completed: number;
}

/** A student's position in their assigned track, grouped for display. */
export function trackProgress(trackId: string | null, rows: ProgressLike[]) {
  const track = trackById(trackId);
  if (!track) return null;
  const byId = new Map(rows.map((r) => [r.item_id, r]));
  const items = track.items.map((id) => ({ id, info: itemInfo(id)!, row: byId.get(id) }));
  const done = items.filter((i) => i.row?.completed).length;
  const groups: { name: string; items: typeof items }[] = [];
  for (const it of items) {
    const g = groups.find((x) => x.name === it.info.group);
    if (g) g.items.push(it);
    else groups.push({ name: it.info.group, items: [it] });
  }
  return { track, items, groups, done, total: items.length, pct: items.length ? done / items.length : 0, next: items.find((i) => !i.row?.completed) };
}
