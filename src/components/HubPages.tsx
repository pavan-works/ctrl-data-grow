import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Images,
  MapPin,
} from 'lucide-react';
import { HUB_IMAGES } from '../data/hubImages';
import {
  HUB_BOOKS,
  HUB_CAMPUS_VISITS,
  HUB_RESOURCES,
  type BookItem,
  type CampusVisitItem,
} from '../data/hubs';
import type { RoutePath } from '../utils/cdg';
import { filterBooks, filterResources, filterVisits, toggleSavedId } from '../utils/hubs';
import { DocAnalyzerPanel } from './DocAnalyzerPanel';
import { ArticleReaderView, BookDetailModal, PhotoLightbox } from './HubModals';
import { HubBookplateArt } from './ScholarMotifs';
import { LiveResearchPanel } from './LiveResearchPanel';
import { SafeImage } from './SafeImage';
import { SemanticSearchBar, type SemanticMatch } from './SemanticSearchBar';

const SAVED_BOOKS_KEY = 'cdg-saved-books-v1';
const SAVED_RESOURCES_KEY = 'cdg-saved-resources-v1';

function loadSaved(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

interface HubPageProps {
  route: Exclude<RoutePath, '/' | '/planner'>;
  onNavigate: (path: RoutePath, hash?: string) => void;
}

export function HubPage({ route, onNavigate }: HubPageProps) {
  const [query, setQuery] = useState('');
  const [primaryFilter, setPrimaryFilter] = useState('All');
  const [secondaryFilter, setSecondaryFilter] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [semanticMatches, setSemanticMatches] = useState<SemanticMatch[] | null>(null);

  const [savedBooks, setSavedBooks] = useState<string[]>(() => loadSaved(SAVED_BOOKS_KEY));
  const [savedResources, setSavedResources] = useState<string[]>(() =>
    loadSaved(SAVED_RESOURCES_KEY),
  );

  const [activeBook, setActiveBook] = useState<BookItem | null>(null);
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    visit: CampusVisitItem;
    index: number;
  } | null>(null);

  useEffect(() => {
    setQuery('');
    setPrimaryFilter('All');
    setSecondaryFilter('All');
    setSavedOnly(false);
    setSemanticMatches(null);
    setActiveBook(null);
    setActiveArticleId(null);
    setLightboxState(null);
  }, [route]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_BOOKS_KEY, JSON.stringify(savedBooks));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedBooks]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_RESOURCES_KEY, JSON.stringify(savedResources));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedResources]);

  const scoreMap = useMemo(() => {
    const map = new Map<string, number>();
    semanticMatches?.forEach((m) => map.set(m.id, m.percent));
    return map;
  }, [semanticMatches]);

  const rankSort = <T extends { id: string }>(items: T[]): T[] => {
    if (!semanticMatches) return items;
    return [...items].sort((a, b) => (scoreMap.get(b.id) ?? -1) - (scoreMap.get(a.id) ?? -1));
  };

  const searchableItems = useMemo(() => {
    if (route === '/books') {
      return HUB_BOOKS.map((b) => ({
        id: b.id,
        text: `${b.title} by ${b.author}. ${b.category} (${b.level}). ${b.summary}. Takeaways: ${b.takeaways.join(' ')}. Tags: ${b.tags.join(', ')}`,
      }));
    }
    if (route === '/resources') {
      return HUB_RESOURCES.map((r) => ({
        id: r.id,
        text: `${r.title}. ${r.category} for ${r.audience}. ${r.summary}. ${r.keyTakeaways.join(' ')} Tags: ${r.tags.join(', ')}`,
      }));
    }
    return HUB_CAMPUS_VISITS.map((v) => ({
      id: v.id,
      text: `${v.title}. ${v.city} hub, ${v.format}. ${v.summary}. Highlights: ${v.highlights.join(' ')} Tags: ${v.tags.join(', ')}`,
    }));
  }, [route]);

  const bookCategories = useMemo(
    () => ['All', ...Array.from(new Set(HUB_BOOKS.map((b) => b.category)))],
    [],
  );
  const bookLevels = useMemo(
    () => ['All', ...Array.from(new Set(HUB_BOOKS.map((b) => b.level)))],
    [],
  );
  const resourceAudiences = useMemo(
    () => ['All', ...Array.from(new Set(HUB_RESOURCES.map((r) => r.audience)))],
    [],
  );
  const visitCities = useMemo(
    () => ['All', ...Array.from(new Set(HUB_CAMPUS_VISITS.map((v) => v.city)))],
    [],
  );
  const visitFormats = useMemo(
    () => ['All', ...Array.from(new Set(HUB_CAMPUS_VISITS.map((v) => v.format)))],
    [],
  );

  const filteredBooks = useMemo(
    () =>
      rankSort(
        filterBooks(HUB_BOOKS, {
          query,
          category: primaryFilter,
          level: secondaryFilter,
          savedOnly,
          savedIds: savedBooks,
        }),
      ),
    [query, primaryFilter, secondaryFilter, savedOnly, savedBooks, semanticMatches],
  );

  const filteredResources = useMemo(
    () =>
      rankSort(
        filterResources(HUB_RESOURCES, {
          query,
          audience: primaryFilter,
          savedOnly,
          savedIds: savedResources,
        }),
      ),
    [query, primaryFilter, savedOnly, savedResources, semanticMatches],
  );

  const filteredVisits = useMemo(
    () =>
      rankSort(
        filterVisits(HUB_CAMPUS_VISITS, {
          query,
          city: primaryFilter,
          format: secondaryFilter,
        }),
      ),
    [query, primaryFilter, secondaryFilter, semanticMatches],
  );

  const featuredResource = HUB_RESOURCES.find((r) => r.featured) || HUB_RESOURCES[0];
  const activeArticle =
    route === '/resources' && activeArticleId
      ? HUB_RESOURCES.find((r) => r.id === activeArticleId) || null
      : null;

  const resetFilters = () => {
    setQuery('');
    setPrimaryFilter('All');
    setSecondaryFilter('All');
    setSavedOnly(false);
    setSemanticMatches(null);
  };

  const renderCrossHubNav = () => (
    <nav className="cdg-back-bar cdg-hub-nav" aria-label="Hub navigation">
      <button type="button" className="cdg-back-btn" onClick={() => onNavigate('/')}>
        <ArrowLeft size={15} aria-hidden="true" />
        <span>Back to home</span>
      </button>
      <div className="cdg-back-links">
        <button type="button" onClick={() => onNavigate('/planner')}>
          Session Planner
        </button>
        <button
          type="button"
          className={route === '/books' ? 'is-current' : ''}
          aria-current={route === '/books' ? 'page' : undefined}
          onClick={() => onNavigate('/books')}
        >
          Book Hub
        </button>
        <button
          type="button"
          className={route === '/resources' ? 'is-current' : ''}
          aria-current={route === '/resources' ? 'page' : undefined}
          onClick={() => onNavigate('/resources')}
        >
          Resources
        </button>
        <button
          type="button"
          className={route === '/campus-highlights' ? 'is-current' : ''}
          aria-current={route === '/campus-highlights' ? 'page' : undefined}
          onClick={() => onNavigate('/campus-highlights')}
        >
          Campus Highlights
        </button>
      </div>
    </nav>
  );

  // Full in-app Article Reader view inside /resources
  if (route === '/resources' && activeArticle) {
    return (
      <main id="top" className="cdg-hub-page">
        <div className="wrap">
          {renderCrossHubNav()}
          <ArticleReaderView
            article={activeArticle}
            isSaved={savedResources.includes(activeArticle.id)}
            onToggleSave={(id) => setSavedResources((prev) => toggleSavedId(prev, id))}
            onBack={() => setActiveArticleId(null)}
            onNavigate={onNavigate}
          />
        </div>
      </main>
    );
  }

  const headMeta =
    route === '/books'
      ? {
          eyebrow: 'Knowledge Hub',
          titleMain: 'Student Knowledge &',
          titleEm: 'Book Hub',
          lead: 'Verified reference books, structured reading tracks, and key takeaways aligned with Ctrl+Data+Grow systems, data, and AI labs.',
          placeholder: 'Smart Match books (e.g., "distributed consensus, indexing, or RAG evaluations")',
          searchLabel: 'Search books by title, author, or topic',
          searchPlaceholder: 'Search title, author, or topic…',
        }
      : route === '/resources'
        ? {
            eyebrow: 'Editorial Hub',
            titleMain: 'Resources &',
            titleEm: 'Articles',
            lead: 'Practical guides, campus workshop checklists, hackathon rubrics, and micro-resources for students, chapters, and faculty.',
            placeholder: 'Smart Match guides (e.g., "how to run a weekend campus hackathon")',
            searchLabel: 'Search articles or tags',
            searchPlaceholder: 'Search guides, tags, or topics…',
          }
        : {
            eyebrow: 'Institutional Milestones',
            titleMain: 'College Visit',
            titleEm: 'Highlights',
            lead: 'City-by-city format showcases and archive slots across Visakhapatnam, Hyderabad, and Bengaluru. Verified campus photos and event dates are added here once approved.',
            placeholder: 'Smart Match campus showcases by city, format, or reference photo',
            searchLabel: 'Search cities, formats, or tracks',
            searchPlaceholder: 'Search cities or formats…',
          };

  const hasFiltersActive =
    query.trim().length > 0 ||
    primaryFilter !== 'All' ||
    secondaryFilter !== 'All' ||
    savedOnly ||
    Boolean(semanticMatches);

  return (
    <main id="top" className="cdg-hub-page">
      <div className="wrap">
        {renderCrossHubNav()}

        <header className="cdg-hub-head cdg-hub-head--with-art">
          <div className="cdg-hub-head__copy">
            <p className="eyebrow">{headMeta.eyebrow}</p>
            <h1 className="cdg-hub-title">
              {headMeta.titleMain} <em>{headMeta.titleEm}</em>
            </h1>
            <p className="lead">{headMeta.lead}</p>
            <div className="cdg-hub-head__actions">
              <button type="button" className="btn" onClick={() => onNavigate('/planner')}>
                <Calendar size={15} aria-hidden="true" />
                <span>
                  {route === '/campus-highlights' ? 'Plan a campus visit' : 'Open Session Planner'}
                </span>
              </button>
              {route === '/campus-highlights' && (
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => onNavigate('/planner', '3d')}
                >
                  <span>Launch 3D Studio</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <div className="cdg-hub-head__badge" aria-hidden="true">
            <HubBookplateArt route={route} variant="hero" />
          </div>
        </header>

        {/* Featured Guide Hero on /resources */}
        {route === '/resources' && !hasFiltersActive && (
          <section className="cdg-featured-guide" aria-label="Featured guide">
            <div className="cdg-featured-guide__media">
              <SafeImage src={HUB_IMAGES[featuredResource.coverImage]} alt={featuredResource.title} loading="eager" />
            </div>
            <div className="cdg-featured-guide__body">
              <div className="cdg-featured-guide__meta mono">
                <span className="cdg-featured-pill">Featured Guide</span>
                <span>{featuredResource.audience}</span>
                <span>·</span>
                <span className="cdg-inline-ic">
                  <Clock size={13} aria-hidden="true" />
                  {featuredResource.readTime}
                </span>
              </div>
              <h2>{featuredResource.title}</h2>
              <p>{featuredResource.summary}</p>
              <div className="cdg-featured-guide__actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setActiveArticleId(featuredResource.id)}
                >
                  <BookOpen size={15} aria-hidden="true" />
                  <span>Read full guide</span>
                </button>
                <button
                  type="button"
                  className="cdg-hub-action-btn"
                  aria-pressed={savedResources.includes(featuredResource.id)}
                  onClick={() =>
                    setSavedResources((prev) => toggleSavedId(prev, featuredResource.id))
                  }
                >
                  <Bookmark
                    size={15}
                    fill={savedResources.includes(featuredResource.id) ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span>
                    {savedResources.includes(featuredResource.id) ? 'Saved' : 'Save for later'}
                  </span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Semantic & Multimodal Smart Match */}
        <SemanticSearchBar
          items={searchableItems}
          onMatches={setSemanticMatches}
          placeholder={headMeta.placeholder}
        />

        {/* Multi-facet Filter Toolbar */}
        <div className="cdg-hub-toolbar">
          <div className="cdg-hub-toolbar__rows">
            <div
              className="cdg-hub-filters"
              role="group"
              aria-label={
                route === '/books'
                  ? 'Filter books by domain'
                  : route === '/resources'
                    ? 'Filter resources by audience'
                    : 'Filter visits by city'
              }
            >
              {(route === '/books'
                ? bookCategories
                : route === '/resources'
                  ? resourceAudiences
                  : visitCities
              ).map((f) => (
                <button
                  key={f}
                  type="button"
                  className="cdg-hub-filter"
                  aria-pressed={primaryFilter === f}
                  onClick={() => setPrimaryFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>

            {route === '/books' && (
              <div className="cdg-hub-subfilters" role="group" aria-label="Filter books by level">
                {bookLevels.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    className="cdg-hub-subfilter"
                    aria-pressed={secondaryFilter === lvl}
                    onClick={() => setSecondaryFilter(lvl)}
                  >
                    {lvl === 'All' ? 'All levels' : lvl}
                  </button>
                ))}
                <button
                  type="button"
                  className="cdg-hub-subfilter is-bookmark"
                  aria-pressed={savedOnly}
                  onClick={() => setSavedOnly((v) => !v)}
                >
                  <Bookmark size={13} fill={savedOnly ? 'currentColor' : 'none'} aria-hidden="true" />
                  <span>Saved ({savedBooks.length})</span>
                </button>
              </div>
            )}

            {route === '/resources' && (
              <div className="cdg-hub-subfilters">
                <button
                  type="button"
                  className="cdg-hub-subfilter is-bookmark"
                  aria-pressed={savedOnly}
                  onClick={() => setSavedOnly((v) => !v)}
                >
                  <Bookmark size={13} fill={savedOnly ? 'currentColor' : 'none'} aria-hidden="true" />
                  <span>Saved ({savedResources.length})</span>
                </button>
              </div>
            )}

            {route === '/campus-highlights' && (
              <div
                className="cdg-hub-subfilters"
                role="group"
                aria-label="Filter highlights by format"
              >
                {visitFormats.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    className="cdg-hub-subfilter"
                    aria-pressed={secondaryFilter === fmt}
                    onClick={() => setSecondaryFilter(fmt)}
                  >
                    {fmt === 'All' ? 'All formats' : fmt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <input
            type="search"
            className="cdg-hub-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={headMeta.searchPlaceholder}
            aria-label={headMeta.searchLabel}
          />
        </div>

        {/* BOOKS GRID */}
        {route === '/books' &&
          (filteredBooks.length === 0 ? (
            <div className="cdg-empty">
              <p>
                {savedOnly && savedBooks.length === 0
                  ? 'You have not saved any books yet. Click the bookmark icon on any book to build your reading list.'
                  : 'No books matched your current filters.'}
              </p>
              <button type="button" className="btn btn--ghost" onClick={resetFilters}>
                <span>Reset filters</span>
              </button>
            </div>
          ) : (
            <div className="cdg-book-grid">
              {filteredBooks.map((book) => {
                const isSaved = savedBooks.includes(book.id);
                return (
                  <article key={book.id} className="cdg-book-card">
                    <div
                      className="cdg-book-card__cover"
                      style={{ ['--bk-accent' as string]: book.accentHex }}
                    >
                      <SafeImage
                        src={HUB_IMAGES[book.coverImage]}
                        alt={`Cover artwork for ${book.title} by ${book.author}`}
                        loading="lazy"
                      />
                      <span className="cdg-book-card__badge mono">{book.level}</span>
                      <button
                        type="button"
                        className="cdg-save-fab"
                        aria-label={isSaved ? `Remove ${book.title} from saved list` : `Save ${book.title}`}
                        aria-pressed={isSaved}
                        onClick={() => setSavedBooks((prev) => toggleSavedId(prev, book.id))}
                      >
                        <Bookmark
                          size={15}
                          fill={isSaved ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div className="cdg-book-card__body">
                      <p className="cdg-hub-item__meta mono">
                        {book.category} · {book.year}
                        {scoreMap.has(book.id) && (
                          <span className="cdg-match-score">{scoreMap.get(book.id)}% match</span>
                        )}
                      </p>
                      <h2>{book.title}</h2>
                      <p className="cdg-book-card__author">{book.author}</p>
                      <p className="cdg-book-card__summary">{book.summary}</p>
                      <div className="cdg-book-card__footer">
                        <button
                          type="button"
                          className="btn btn--ghost"
                          onClick={() => setActiveBook(book)}
                        >
                          <span>Preview takeaways</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ))}

        {/* RESOURCES GRID */}
        {route === '/resources' &&
          (filteredResources.length === 0 ? (
            <div className="cdg-empty">
              <p>
                {savedOnly && savedResources.length === 0
                  ? 'No saved guides yet. Bookmark any resource to keep it handy for your next session.'
                  : 'No articles matched your current filters.'}
              </p>
              <button type="button" className="btn btn--ghost" onClick={resetFilters}>
                <span>Reset filters</span>
              </button>
            </div>
          ) : (
            <div className="cdg-resource-grid">
              {filteredResources.map((item) => {
                const isSaved = savedResources.includes(item.id);
                return (
                  <article key={item.id} className="cdg-resource-card">
                    <div className="cdg-resource-card__media">
                      <SafeImage
                        src={HUB_IMAGES[item.coverImage]}
                        alt={`Illustration for ${item.title}`}
                        loading="lazy"
                      />
                      <button
                        type="button"
                        className="cdg-save-fab"
                        aria-label={isSaved ? `Remove ${item.title} from saved guides` : `Save ${item.title}`}
                        aria-pressed={isSaved}
                        onClick={() =>
                          setSavedResources((prev) => toggleSavedId(prev, item.id))
                        }
                      >
                        <Bookmark
                          size={15}
                          fill={isSaved ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    <div className="cdg-resource-card__body">
                      <p className="cdg-hub-item__meta mono">
                        {item.category} · {item.audience} · {item.readTime}
                        {scoreMap.has(item.id) && (
                          <span className="cdg-match-score">{scoreMap.get(item.id)}% match</span>
                        )}
                      </p>
                      <h2>{item.title}</h2>
                      <p className="cdg-resource-card__summary">{item.summary}</p>
                      <div className="cdg-resource-card__footer">
                        <span className="mono cdg-resource-card__date">{item.publishedDate}</span>
                        <button
                          type="button"
                          className="btn btn--ghost"
                          onClick={() => setActiveArticleId(item.id)}
                        >
                          <span>Read guide</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ))}

        {/* CAMPUS HIGHLIGHTS GRID */}
        {route === '/campus-highlights' &&
          (filteredVisits.length === 0 ? (
            <div className="cdg-empty">
              <p>No campus showcases matched your current city or format filter.</p>
              <button type="button" className="btn btn--ghost" onClick={resetFilters}>
                <span>Reset filters</span>
              </button>
            </div>
          ) : (
            <>
              <div className="cdg-visits-grid">
                {filteredVisits.map((visit) => (
                  <article key={visit.id} className="cdg-visit-card">
                    <button
                      type="button"
                      className="cdg-visit-card__media"
                      onClick={() => setLightboxState({ visit, index: 0 })}
                      aria-label={`Open photo gallery for ${visit.title}`}
                    >
                      <SafeImage src={HUB_IMAGES[visit.coverImage]} alt={visit.title} loading="lazy" />
                      <span className="cdg-visit-card__gallery-pill mono">
                        <Images size={13} aria-hidden="true" />
                        <span>{visit.gallery.length} photos</span>
                      </span>
                    </button>

                    <div className="cdg-visit-card__body">
                      <div className="cdg-visit-card__meta mono">
                        <span className="cdg-inline-ic">
                          <MapPin size={13} aria-hidden="true" />
                          {visit.city}
                        </span>
                        <span>·</span>
                        <span>{visit.format}</span>
                        {scoreMap.has(visit.id) && (
                          <span className="cdg-match-score">{scoreMap.get(visit.id)}% match</span>
                        )}
                      </div>

                      <h2>{visit.title}</h2>
                      <p className="cdg-visit-card__inst mono">
                        {visit.institution} · {visit.timelineLabel}
                      </p>
                      <p className="cdg-visit-card__summary">{visit.summary}</p>

                      <ul className="cdg-check-list cdg-visit-card__highlights">
                        {visit.highlights.map((h) => (
                          <li key={h}>
                            <Check size={14} aria-hidden="true" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="cdg-visit-card__footer">
                        <button
                          type="button"
                          className="btn btn--ghost"
                          onClick={() => setLightboxState({ visit, index: 0 })}
                        >
                          <Images size={15} aria-hidden="true" />
                          <span>Open gallery</span>
                        </button>
                        <button
                          type="button"
                          className="btn"
                          onClick={() => onNavigate('/planner')}
                        >
                          <span>Book format</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <section className="cdg-visit-cta-band" aria-label="Schedule your campus visit">
                <div>
                  <p className="eyebrow">Host Ctrl+Data+Grow</p>
                  <h2>Bring a live lab or hackathon to your campus.</h2>
                  <p>
                    Pick consecutive workshop days, share your batch size, and submit an inquiry
                    directly through the interactive Session Planner.
                  </p>
                </div>
                <div className="cdg-visit-cta-band__actions">
                  <button type="button" className="btn" onClick={() => onNavigate('/planner')}>
                    <span>Open Session Planner</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => onNavigate('/', 'contact')}
                  >
                    <span>Contact details</span>
                  </button>
                </div>
              </section>
            </>
          ))}

        {/* Live Google Search Grounding + Document Analyzer inside Resources Hub */}
        {route === '/resources' && (
          <div className="cdg-hub-tools-stack">
            <LiveResearchPanel compact />
            <DocAnalyzerPanel compact />
          </div>
        )}
      </div>

      {/* Accessible Book Detail Preview Modal */}
      {activeBook && (
        <BookDetailModal
          book={activeBook}
          isSaved={savedBooks.includes(activeBook.id)}
          onToggleSave={(id) => setSavedBooks((prev) => toggleSavedId(prev, id))}
          onClose={() => setActiveBook(null)}
          onPlanSession={() => {
            setActiveBook(null);
            onNavigate('/planner');
          }}
        />
      )}

      {/* Accessible Photo Lightbox Gallery */}
      {lightboxState && (
        <PhotoLightbox
          visit={lightboxState.visit}
          initialIndex={lightboxState.index}
          onClose={() => setLightboxState(null)}
          onPlanVisit={() => {
            setLightboxState(null);
            onNavigate('/planner');
          }}
        />
      )}
    </main>
  );
}
