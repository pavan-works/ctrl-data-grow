import type { BookItem, CampusVisitItem, ResourceItem } from '../data/hubs';

export function toggleSavedId(current: string[], id: string): string[] {
  return current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
}

export function filterBooks(
  items: BookItem[],
  opts: {
    query: string;
    category: string;
    level: string;
    savedOnly?: boolean;
    savedIds?: string[];
  },
): BookItem[] {
  const q = opts.query.trim().toLowerCase();
  const savedSet = new Set(opts.savedIds || []);
  return items.filter((item) => {
    if (opts.savedOnly && !savedSet.has(item.id)) return false;
    if (opts.category !== 'All' && item.category !== opts.category) return false;
    if (opts.level !== 'All' && item.level !== opts.level) return false;
    if (!q) return true;
    const hay = [item.title, item.author, item.summary, item.category, item.level, ...item.tags]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

export function filterResources(
  items: ResourceItem[],
  opts: {
    query: string;
    audience: string;
    savedOnly?: boolean;
    savedIds?: string[];
  },
): ResourceItem[] {
  const q = opts.query.trim().toLowerCase();
  const savedSet = new Set(opts.savedIds || []);
  return items.filter((item) => {
    if (opts.savedOnly && !savedSet.has(item.id)) return false;
    if (opts.audience !== 'All' && item.audience !== opts.audience) return false;
    if (!q) return true;
    const hay = [item.title, item.summary, item.category, item.audience, ...item.tags]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

export function filterVisits(
  items: CampusVisitItem[],
  opts: {
    query: string;
    city: string;
    format: string;
  },
): CampusVisitItem[] {
  const q = opts.query.trim().toLowerCase();
  return items.filter((item) => {
    if (opts.city !== 'All' && item.city !== opts.city) return false;
    if (opts.format !== 'All' && item.format !== opts.format) return false;
    if (!q) return true;
    const hay = [item.title, item.summary, item.city, item.format, item.institution, ...item.tags]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

export function wrapIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return (current + delta + total) % total;
}
