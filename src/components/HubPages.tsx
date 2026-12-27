import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { HUB_BOOKS, HUB_CAMPUS_VISITS, HUB_RESOURCES } from '../data/hubs';
import { filterByQueryAndTag, type RoutePath } from '../utils/cdg';
import { DocAnalyzerPanel } from './DocAnalyzerPanel';
import { SemanticSearchBar, type SemanticMatch } from './SemanticSearchBar';

interface HubPageProps {
  route: Exclude<RoutePath, '/' | '/planner'>;
  onNavigate: (path: RoutePath, hash?: string) => void;
}

export function HubPage({ route, onNavigate }: HubPageProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [semanticMatches, setSemanticMatches] = useState<SemanticMatch[] | null>(null);

  useEffect(() => {
    setQuery('');
    setFilter('All');
    setSelectedId(null);
    setSemanticMatches(null);
  }, [route]);

  const scoreMap = useMemo(() => {
    const map = new Map<string, number>();
    semanticMatches?.forEach((m) => map.set(m.id, m.percent));
    return map;
  }, [semanticMatches]);

  const searchableItems = useMemo(() => {
    if (route === '/books') {
      return HUB_BOOKS.map((b) => ({
        id: b.id,
        text: `${b.title}. ${b.category} (${b.level}). ${b.summary}. Tags: ${b.tags.join(', ')}`,
      }));
    }
    if (route === '/resources') {
      return HUB_RESOURCES.map((r) => ({
        id: r.id,
        text: `${r.title}. ${r.category} for ${r.audience}. ${r.summary}. ${r.body.join(' ')} Tags: ${r.tags.join(', ')}`,
      }));
    }
    return HUB_CAMPUS_VISITS.map((v) => ({
      id: v.id,
      text: `${v.title}. ${v.city} hub, ${v.format}. ${v.summary}. Tags: ${v.tags.join(', ')}`,
    }));
  }, [route]);

  const rankSort = <T extends { id: string }>(items: T[]): T[] => {
    if (!semanticMatches) return items;
    return [...items].sort((a, b) => (scoreMap.get(b.id) ?? -1) - (scoreMap.get(a.id) ?? -1));
  };

  const config = useMemo(() => {
    if (route === '/books') {
      const categories = ['All', ...Array.from(new Set(HUB_BOOKS.map((b) => b.category)))];
      const filtered = rankSort(filterByQueryAndTag(HUB_BOOKS, query, filter, 'category'));
      return {
        eyebrow: 'Knowledge Hub',
        titleMain: 'Student Knowledge &',
        titleEm: 'Book Hub',
        lead: 'Structured reading tracks and reference shelves for students exploring systems, analytics, and applied AI.',
        filters: categories,
        searchPlaceholder: 'Search books or topics...',
        filtered,
        mode: 'books' as const,
      };
    }
    if (route === '/resources') {
      const categories = ['All', ...Array.from(new Set(HUB_RESOURCES.map((r) => r.category)))];
      const filtered = rankSort(filterByQueryAndTag(HUB_RESOURCES, query, filter, 'category'));
      return {
        eyebrow: 'Editorial Hub',
        titleMain: 'Resources &',
        titleEm: 'Articles',
        lead: 'Practical guides, micro-resources, and playbooks for students, chapters, and faculty coordinators.',
        filters: categories,
        searchPlaceholder: 'Search resources or tags...',
        filtered,
        mode: 'resources' as const,
      };
    }
    const cities = ['All', ...Array.from(new Set(HUB_CAMPUS_VISITS.map((v) => v.city)))];
    const filtered = rankSort(filterByQueryAndTag(HUB_CAMPUS_VISITS, query, filter, 'city'));
    return {
      eyebrow: 'Institutional Milestones',
      titleMain: 'College Visit',
      titleEm: 'Highlights',
      lead: 'Archive of institutional collaborations, workshops, and chapter sessions across Visakhapatnam, Hyderabad, and Bengaluru.',
      filters: cities,
      searchPlaceholder: 'Search cities or formats...',
      filtered,
      mode: 'visits' as const,
    };
  }, [route, query, filter, semanticMatches]);

  const selectedBook =
    config.mode === 'books' ? HUB_BOOKS.find((b) => b.id === selectedId) || null : null;
  const selectedResource =
    config.mode === 'resources'
      ? HUB_RESOURCES.find((r) => r.id === selectedId) || null
      : null;
  const selectedVisit =
    config.mode === 'visits'
      ? HUB_CAMPUS_VISITS.find((v) => v.id === selectedId) || null
      : null;

  const resetFilters = () => {
    setQuery('');
    setFilter('All');
    setSemanticMatches(null);
  };

  return (
    <main id="top" className="cdg-hub-page">
      <div className="wrap">
        <div className="cdg-hub-head">
          <p className="eyebrow">{config.eyebrow}</p>
          <h1 className="cdg-hub-title">
            {config.titleMain} <em>{config.titleEm}</em>
          </h1>
          <p className="lead">{config.lead}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button
              type="button"
              className="btn btn--ghost"
              style={{ gap: 8, paddingLeft: 18, paddingRight: 22 }}
              onClick={() => onNavigate('/')}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to home
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onNavigate('/planner')}
            >
              Open Session Planner
              <span className="btn__ic">
                <svg aria-hidden="true">
                  <use href="#i-arrow" />
                </svg>
              </span>
            </button>
          </div>
        </div>

        {/* Semantic & Multimodal Smart Match */}
        <SemanticSearchBar
          items={searchableItems}
          onMatches={setSemanticMatches}
          placeholder={
            route === '/books'
              ? 'Smart Match books (e.g., "distributed database scaling and SQL tuning")'
              : route === '/resources'
                ? 'Smart Match guides (e.g., "how to run a weekend campus hackathon")'
                : 'Smart Match campus highlights by topic, format, or reference photo'
          }
        />

        <div className="cdg-hub-toolbar">
          <div className="cdg-hub-filters" role="group" aria-label="Filter items">
            {config.filters.map((f) => (
              <button
                key={f}
                type="button"
                className="cdg-hub-filter"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="cdg-hub-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={config.searchPlaceholder}
            aria-label={config.searchPlaceholder}
          />
        </div>

        {config.filtered.length === 0 ? (
          <div className="cdg-empty">
            <p>No entries matched your current search or filter.</p>
            <button
              type="button"
              className="btn btn--ghost"
              style={{ paddingRight: 22 }}
              onClick={resetFilters}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="cdg-hub-items">
            {config.mode === 'books' &&
              config.filtered.map((item) => (
                <article key={item.id} className="cdg-hub-item">
                  <p className="cdg-hub-item__meta mono">
                    {item.category} · {item.level} · {item.status}
                    {scoreMap.has(item.id) && (
                      <span className="cdg-match-score">{scoreMap.get(item.id)}% match</span>
                    )}
                  </p>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <div>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => setSelectedId(item.id === selectedId ? null : item.id)}
                    >
                      {item.id === selectedId ? 'Close preview' : 'Preview slot'}
                      <span className="btn__ic">
                        <svg aria-hidden="true">
                          <use href="#i-arrow" />
                        </svg>
                      </span>
                    </button>
                  </div>
                </article>
              ))}

            {config.mode === 'resources' &&
              config.filtered.map((item) => (
                <article key={item.id} className="cdg-hub-item">
                  <p className="cdg-hub-item__meta mono">
                    {item.category} · {item.audience}
                    {scoreMap.has(item.id) && (
                      <span className="cdg-match-score">{scoreMap.get(item.id)}% match</span>
                    )}
                  </p>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <div>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => setSelectedId(item.id === selectedId ? null : item.id)}
                    >
                      {item.id === selectedId ? 'Close guide' : 'Read guide'}
                      <span className="btn__ic">
                        <svg aria-hidden="true">
                          <use href="#i-arrow" />
                        </svg>
                      </span>
                    </button>
                  </div>
                </article>
              ))}

            {config.mode === 'visits' &&
              config.filtered.map((item) => (
                <article key={item.id} className="cdg-hub-item">
                  <p className="cdg-hub-item__meta mono">
                    {item.city} · {item.format}
                    {scoreMap.has(item.id) && (
                      <span className="cdg-match-score">{scoreMap.get(item.id)}% match</span>
                    )}
                  </p>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <div>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => setSelectedId(item.id === selectedId ? null : item.id)}
                    >
                      {item.id === selectedId ? 'Close details' : 'View slot'}
                      <span className="btn__ic">
                        <svg aria-hidden="true">
                          <use href="#i-arrow" />
                        </svg>
                      </span>
                    </button>
                  </div>
                </article>
              ))}
          </div>
        )}

        {selectedBook && (
          <article className="cdg-hub-reader">
            <p className="eyebrow">Book Hub Preview</p>
            <h2 className="h2" style={{ fontSize: 'clamp(26px, 3vw, 38px)' }}>
              {selectedBook.title}
            </h2>
            <p>
              <strong>Track:</strong> {selectedBook.category} ({selectedBook.level})
              <br />
              <strong>Source slot:</strong> {selectedBook.author}
            </p>
            <p>{selectedBook.summary}</p>
            <p className="mono" style={{ fontSize: 13 }}>
              Tags: {selectedBook.tags.join(' · ')}
            </p>
          </article>
        )}

        {selectedResource && (
          <article className="cdg-hub-reader">
            <p className="eyebrow">{selectedResource.readTime}</p>
            <h2 className="h2" style={{ fontSize: 'clamp(26px, 3vw, 38px)' }}>
              {selectedResource.title}
            </h2>
            {selectedResource.body.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </article>
        )}

        {selectedVisit && (
          <article className="cdg-hub-reader">
            <p className="eyebrow">{selectedVisit.city} Hub</p>
            <h2 className="h2" style={{ fontSize: 'clamp(26px, 3vw, 38px)' }}>
              {selectedVisit.title}
            </h2>
            <p>
              <strong>Institution:</strong> {selectedVisit.institution}
              <br />
              <strong>Format:</strong> {selectedVisit.format}
            </p>
            <p>{selectedVisit.summary}</p>
          </article>
        )}

        {/* Document & File Analyzer inside Resources Hub */}
        {route === '/resources' && (
          <div style={{ marginTop: 48 }}>
            <DocAnalyzerPanel compact />
          </div>
        )}
      </div>
    </main>
  );
}
