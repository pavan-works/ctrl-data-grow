export interface GroundedSource {
  title: string;
  url: string;
  domain: string;
}

export interface ResearchResponse {
  ok: true;
  model: string;
  query: string;
  hub: string;
  answer: string;
  sources: GroundedSource[];
  searchQueries: string[];
}

interface UnknownRecord {
  [key: string]: unknown;
}

function asRecord(v: unknown): UnknownRecord | null {
  return v && typeof v === 'object' ? (v as UnknownRecord) : null;
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractDomain(raw: string): string {
  try {
    return new URL(raw).hostname.replace(/^www\./i, '');
  } catch {
    return '';
  }
}

/**
 * Safely extract unique verified HTTP(S) citations and issued search queries
 * from a Gemini Interactions API response (`interaction.steps`).
 */
export function extractGroundingFromInteraction(interaction: unknown): {
  answer: string;
  sources: GroundedSource[];
  searchQueries: string[];
} {
  const root = asRecord(interaction);
  const directText = typeof root?.output_text === 'string' ? root.output_text.trim() : '';
  const steps = Array.isArray(root?.steps) ? root.steps : [];

  const textParts: string[] = [];
  const sourceMap = new Map<string, GroundedSource>();
  const querySet = new Set<string>();

  const registerSource = (rawUrl: unknown, rawTitle: unknown) => {
    if (typeof rawUrl !== 'string') return;
    const url = rawUrl.trim();
    if (!url || !isSafeHttpUrl(url)) return;
    if (sourceMap.has(url)) return;
    const domain = extractDomain(url);
    const title =
      typeof rawTitle === 'string' && rawTitle.trim().length > 0
        ? rawTitle.trim()
        : domain || url;
    sourceMap.set(url, { title, url, domain });
  };

  for (const rawStep of steps) {
    const step = asRecord(rawStep);
    if (!step) continue;

    // Track executed Google Search queries
    if (step.type === 'google_search_call') {
      const args = asRecord(step.arguments);
      const queries = Array.isArray(args?.queries) ? args.queries : [];
      for (const q of queries) {
        if (typeof q === 'string' && q.trim()) querySet.add(q.trim());
      }
      if (typeof args?.query === 'string' && args.query.trim()) {
        querySet.add(args.query.trim());
      }
    }

    // Collect URLs returned directly in google_search_result steps
    if (step.type === 'google_search_result') {
      const results = Array.isArray(step.result)
        ? step.result
        : Array.isArray(step.results)
          ? step.results
          : [];
      for (const entry of results) {
        const rec = asRecord(entry);
        if (!rec) continue;
        registerSource(rec.url ?? rec.uri, rec.title ?? rec.name);
      }
    }

    // Collect model_output text & url_citation annotations
    if (step.type === 'model_output') {
      const content = Array.isArray(step.content) ? step.content : [];
      for (const rawBlock of content) {
        const block = asRecord(rawBlock);
        if (!block) continue;
        if (block.type === 'text' && typeof block.text === 'string' && block.text.trim()) {
          textParts.push(block.text.trim());
        }
        const annotations = Array.isArray(block.annotations) ? block.annotations : [];
        for (const rawAnn of annotations) {
          const ann = asRecord(rawAnn);
          if (!ann) continue;
          if (ann.type === 'url_citation' || ann.url || ann.uri) {
            registerSource(ann.url ?? ann.uri, ann.title);
          }
        }
      }
    }
  }

  return {
    answer: directText || textParts.join('\n\n').trim(),
    sources: Array.from(sourceMap.values()),
    searchQueries: Array.from(querySet),
  };
}

/**
 * Splits grounded prose into clean display paragraphs without raw markdown injection.
 */
export function splitAnswerParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.replace(/^#{1,4}\s+/, '').trim())
    .filter(Boolean);
}

/**
 * Builds a concise session-notes snippet referencing the live search brief and top sources.
 */
export function formatResearchForSessionNotes(
  query: string,
  answer: string,
  sources: GroundedSource[],
): string {
  const firstLine = answer
    .split(/\n+/)
    .map((l) => l.replace(/^[\-*•#\s]+/, '').trim())
    .find((l) => l.length > 20) || answer.slice(0, 220);

  const clipped = firstLine.length > 260 ? `${firstLine.slice(0, 257).trimEnd()}…` : firstLine;
  const topSources = sources.slice(0, 3).map((s) => `${s.domain || s.title}: ${s.url}`);
  const lines = [`Research brief (${query.trim()}): ${clipped}`];
  if (topSources.length > 0) {
    lines.push('Sources:', ...topSources.map((s) => `• ${s}`));
  }
  return lines.join('\n');
}
