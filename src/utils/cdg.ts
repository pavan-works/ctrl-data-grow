export type ThemeKey = 'mint' | 'dark' | 'ocean' | 'blossom' | 'sand';

export const THEME_ORDER: ThemeKey[] = ['mint', 'dark', 'ocean', 'blossom', 'sand'];

export const THEME_NAMES: Record<ThemeKey, string> = {
  mint: 'Mint',
  dark: 'Dark',
  ocean: 'Ocean',
  blossom: 'Blossom',
  sand: 'Sand',
};

export function isValidTheme(value: string | null | undefined): value is ThemeKey {
  return Boolean(value && THEME_ORDER.includes(value as ThemeKey));
}

export type RoutePath = '/' | '/planner' | '/books' | '/resources' | '/campus-highlights';

export const ROUTE_LIST: RoutePath[] = [
  '/',
  '/planner',
  '/books',
  '/resources',
  '/campus-highlights',
];

export interface RouteMeta {
  title: string;
  description: string;
  canonical: string;
}

export const ROUTE_META: Record<RoutePath, RouteMeta> = {
  '/': {
    title: 'Ctrl+Data+Grow — Bridging Campus Talent & Industry Leaders',
    description:
      'Connecting technical colleges, universities, and student chapters across Visakhapatnam, Hyderabad, and Bengaluru with verified senior industry leaders for talks, workshops, labs, and hackathons.',
    canonical: 'https://ctrldatagrow.in/',
  },
  '/planner': {
    title: 'Campus Session Planner & 3D Studio — Ctrl+Data+Grow',
    description:
      'Interactive Month, Schedule, and 3D Campus Session Planner to schedule guest lectures, architecture labs, workshops, and hackathons with Ctrl+Data+Grow.',
    canonical: 'https://ctrldatagrow.in/planner',
  },
  '/books': {
    title: 'Student Knowledge & Book Hub — Ctrl+Data+Grow',
    description:
      'Curated technical books, foundational reading tracks, and micro-resources recommended for engineering students by Ctrl+Data+Grow.',
    canonical: 'https://ctrldatagrow.in/books',
  },
  '/resources': {
    title: 'Resources & Articles — Ctrl+Data+Grow',
    description:
      'Insights, guides, and practical playbooks for students, student chapters, and academic institutions building industry readiness.',
    canonical: 'https://ctrldatagrow.in/resources',
  },
  '/campus-highlights': {
    title: 'College Visit Highlights — Ctrl+Data+Grow',
    description:
      'Institutional milestones, guest talks, interactive workshops, and campus collaborations across Visakhapatnam, Hyderabad, and Bengaluru.',
    canonical: 'https://ctrldatagrow.in/campus-highlights',
  },
};

export function normalizeRoute(pathname: string): RoutePath {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  if (ROUTE_LIST.includes(clean as RoutePath)) {
    return clean as RoutePath;
  }
  return '/';
}

export function parseInternalHref(href: string): { path: RoutePath; hash: string } | null {
  if (!href || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:')) {
    return null;
  }
  if (href.startsWith('#')) {
    return { path: '/', hash: href.slice(1) };
  }
  if (href.startsWith('/')) {
    const [rawPath, rawHash = ''] = href.split('#');
    return { path: normalizeRoute(rawPath), hash: rawHash };
  }
  return null;
}

export function computeStageLifts(posPercent: number, count: number): string[] {
  const at = ((100 - posPercent) / 100) * (count - 1);
  return Array.from({ length: count }, (_, i) =>
    Math.exp(-((i - at) ** 2) / 1.3).toFixed(3),
  );
}

export function ramp(v: number, a: number, b: number): number {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function filterByQueryAndTag<T extends { title: string; summary: string; tags?: string[]; category?: string; city?: string }>(
  items: T[],
  query: string,
  filterValue: string,
  field: 'category' | 'city' = 'category',
): T[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchFilter =
      filterValue === 'All' || (item[field] || '').toLowerCase() === filterValue.toLowerCase();
    if (!matchFilter) return false;
    if (!q) return true;
    const hay = [item.title, item.summary, ...(item.tags || [])].join(' ').toLowerCase();
    return hay.includes(q);
  });
}
