import { useState } from 'react';
import { ArrowUpRight, Globe, Loader2, Search, Sparkles, X } from 'lucide-react';
import {
  formatResearchForSessionNotes,
  splitAnswerParagraphs,
  type GroundedSource,
  type ResearchResponse,
} from '../utils/research';

interface LiveResearchPanelProps {
  onClose?: () => void;
  onApplyToSession?: (payload: { title: string; notes: string; sources: GroundedSource[] }) => void;
  compact?: boolean;
}

const HUB_OPTIONS = ['All hubs', 'Visakhapatnam', 'Hyderabad', 'Bengaluru'] as const;

const SUGGESTED_TOPICS = [
  'Agentic AI engineering skills hiring in India 2026',
  'Practical data engineering syllabus for B.Tech workshops',
  'Top campus hackathon themes for distributed systems',
  'Industry expectations for freshers in BI and analytics',
];

export function LiveResearchPanel({
  onClose,
  onApplyToSession,
  compact = false,
}: LiveResearchPanelProps) {
  const [query, setQuery] = useState('');
  const [hub, setHub] = useState<(typeof HUB_OPTIONS)[number]>('All hubs');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ResearchResponse | null>(null);

  const runSearch = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? query).trim();
    if (q.length < 3) {
      setError('Enter at least 3 characters to run a live grounded search.');
      return;
    }
    if (overrideQuery !== undefined) setQuery(overrideQuery);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/research/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, hub }),
      });

      const payload = (await res.json()) as Partial<ResearchResponse> & { error?: string };
      if (!res.ok || !payload.ok || !payload.answer) {
        setError(payload.error || 'Could not complete live web research.');
        setData(null);
        return;
      }

      setData({
        ok: true,
        model: payload.model || 'gemini-helium',
        query: payload.query || q,
        hub: payload.hub || hub,
        answer: payload.answer,
        sources: Array.isArray(payload.sources) ? payload.sources : [],
        searchQueries: Array.isArray(payload.searchQueries) ? payload.searchQueries : [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error while querying live search.');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    void runSearch();
  };

  const paragraphs = data ? splitAnswerParagraphs(data.answer) : [];

  return (
    <section
      className={`cdg-ai-panel cdg-research-panel${compact ? ' is-compact' : ''}`}
      aria-label="Live Industry Research powered by Google Search grounding"
    >
      <div className="cdg-ai-panel__head">
        <div>
          <p className="eyebrow">Live Industry Research</p>
          <h3>Ground session topics in real-time web data</h3>
          <p className="cdg-ai-panel__sub">
            Pull up-to-date engineering hiring trends, workshop ideas, and regional campus context
            with live Google Search citations.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            className="cdg-icon-btn"
            onClick={onClose}
            aria-label="Close live research panel"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <form className="cdg-ai-form" onSubmit={handleSubmit}>
        <div className="cdg-research-hubs" role="group" aria-label="Filter research focus by hub">
          {HUB_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={`cdg-hub-subfilter${hub === option ? ' is-bookmark' : ''}`}
              aria-pressed={hub === option}
              onClick={() => setHub(option)}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="cdg-ai-row">
          <div className="cdg-smart-search__input-wrap">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about current tech stacks, campus hackathon trends, or regional hiring…"
              aria-label="Live research topic"
            />
          </div>
          <button type="submit" className="btn" disabled={loading || query.trim().length < 3}>
            {loading ? (
              <>
                <Loader2 size={15} className="cdg-spin" aria-hidden="true" />
                <span>Searching</span>
              </>
            ) : (
              <>
                <Globe size={15} aria-hidden="true" />
                <span>Search web</span>
              </>
            )}
          </button>
        </div>

        <div className="cdg-research-chips" aria-label="Suggested research prompts">
          {SUGGESTED_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              className="cdg-research-chip"
              disabled={loading}
              onClick={() => void runSearch(topic)}
            >
              <Sparkles size={12} aria-hidden="true" />
              <span>{topic}</span>
            </button>
          ))}
        </div>
      </form>

      {error && (
        <div className="cdg-ai-alert" role="alert">
          <strong>Live search unavailable:</strong> {error}
        </div>
      )}

      {data && (
        <div className="cdg-ai-results">
          <div className="cdg-ai-result-card cdg-research-brief">
            <div className="cdg-research-brief__head">
              <span className="eyebrow">Grounded Brief · {data.hub}</span>
              <span className="mono cdg-research-meta">
                {data.sources.length} cited source{data.sources.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="cdg-research-brief__copy">
              {paragraphs.map((p, idx) => (
                <p key={`${idx}-${p.slice(0, 16)}`}>{p}</p>
              ))}
            </div>
          </div>

          {data.sources.length > 0 && (
            <div className="cdg-ai-result-card">
              <span className="eyebrow">Verified Web Sources</span>
              <ul className="cdg-source-list">
                {data.sources.map((src) => (
                  <li key={src.url}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cdg-source-link"
                    >
                      <span className="cdg-source-link__meta">
                        <strong>{src.title}</strong>
                        <small className="mono">{src.domain || src.url}</small>
                      </span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {onApplyToSession && (
            <div className="cdg-ai-footer">
              <span className="cdg-research-meta">
                Turn this brief into an editable campus workshop draft.
              </span>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  onApplyToSession({
                    title: data.query.slice(0, 78),
                    notes: formatResearchForSessionNotes(data.query, data.answer, data.sources),
                    sources: data.sources,
                  })
                }
              >
                Use as session topic
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
