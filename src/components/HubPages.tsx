import { useEffect, useMemo, useState } from 'react';
import { HUB_BOOKS, HUB_CAMPUS_VISITS, HUB_RESOURCES } from '../data/hubs';
import { filterByQueryAndTag, type RoutePath } from '../utils/cdg';

interface HubPageProps {
  route: Exclude<RoutePath, '/'>;
  onNavigate: (path: RoutePath, hash?: string) => void;
}

export function HubPage({ route, onNavigate }: HubPageProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    setQuery('');
    setFilter('All');
    setSelectedId(null);
  }, [route]);

  const config = useMemo(() => {
    if (route === '/books') {
      const categories = ['All', ...Array.from(new Set(HUB_BOOKS.map((b) => b.category)))];
      const filtered = filterByQueryAndTag(HUB_BOOKS, query, filter, 'category');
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
      const filtered = filterByQueryAndTag(HUB_RESOURCES, query, filter, 'category');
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
    const filtered = filterByQueryAndTag(HUB_CAMPUS_VISITS, query, filter, 'city');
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
  }, [route, query, filter]);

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
              onClick={() => onNavigate('/')}
            >
              Back to home
              <span className="btn__ic">
                <svg aria-hidden="true">
                  <use href="#i-arrow" />
                </svg>
              </span>
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onNavigate('/', 'plan')}
            >
              Plan a session
              <span className="btn__ic">
                <svg aria-hidden="true">
                  <use href="#i-arrow" />
                </svg>
              </span>
            </button>
          </div>
        </div>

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
      </div>
    </main>
  );
}
