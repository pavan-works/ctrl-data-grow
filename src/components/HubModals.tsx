import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import { HUB_IMAGES } from '../data/hubImages';
import type { BookItem, CampusVisitItem, ResourceItem } from '../data/hubs';
import type { RoutePath } from '../utils/cdg';
import { wrapIndex } from '../utils/hubs';
import { SafeImage } from './SafeImage';

interface BookDetailModalProps {
  book: BookItem;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onPlanSession: () => void;
}

export function BookDetailModal({
  book,
  isSaved,
  onToggleSave,
  onClose,
  onPlanSession,
}: BookDetailModalProps) {
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="cdg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cdg-modal-card cdg-book-modal">
        <button
          type="button"
          className="cdg-modal-close"
          onClick={onClose}
          aria-label="Close book preview"
        >
          <X size={18} />
        </button>

        <div className="cdg-book-modal__cover" style={{ ['--bk-accent' as string]: book.accentHex }}>
          <SafeImage
            src={HUB_IMAGES[book.coverImage]}
            alt={`Cover artwork for ${book.title} by ${book.author}`}
            loading="eager"
          />
          <div className="cdg-book-modal__cover-overlay">
            <span className="cdg-book-modal__pill mono">{book.category} · {book.level}</span>
            <p className="cdg-book-modal__cover-author">{book.author}</p>
          </div>
        </div>

        <div className="cdg-book-modal__body">
          <div className="cdg-book-modal__meta mono">
            <span>{book.status}</span>
            <span>·</span>
            <span>First published {book.year}</span>
          </div>

          <h2 id="book-modal-title">{book.title}</h2>
          <p className="cdg-book-modal__author">By {book.author}</p>
          <p className="cdg-book-modal__summary">{book.summary}</p>

          <div className="cdg-book-modal__section">
            <h3>Who this is for</h3>
            <p>{book.whoFor}</p>
          </div>

          <div className="cdg-book-modal__section">
            <h3>Key takeaways</h3>
            <ul className="cdg-check-list">
              {book.takeaways.map((point) => (
                <li key={point}>
                  <Check size={15} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="cdg-book-modal__pair">
            <Sparkles size={15} aria-hidden="true" />
            <span>
              Pairs well with <strong>{book.recommendedFormat}</strong>
            </span>
          </div>

          <div className="cdg-book-modal__tags">
            {book.tags.map((tag) => (
              <span key={tag} className="cdg-tag-chip">
                {tag}
              </span>
            ))}
          </div>

          <div className="cdg-book-modal__actions">
            <a
              href={book.verifiedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              <span>{book.verifiedLabel}</span>
              <ExternalLink size={15} aria-hidden="true" />
            </a>
            <button
              type="button"
              className={`btn btn--ghost${isSaved ? ' is-saved' : ''}`}
              aria-pressed={isSaved}
              onClick={() => onToggleSave(book.id)}
            >
              <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{isSaved ? 'Saved' : 'Save to list'}</span>
            </button>
            <button type="button" className="btn btn--ghost" onClick={onPlanSession}>
              <span>Plan campus session</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ArticleReaderViewProps {
  article: ResourceItem;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onBack: () => void;
  onNavigate: (path: RoutePath, hash?: string) => void;
}

export function ArticleReaderView({
  article,
  isSaved,
  onToggleSave,
  onBack,
  onNavigate,
}: ArticleReaderViewProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack, article.id]);

  const handleCopyBrief = async () => {
    const text = [
      article.title,
      `${article.category} · ${article.audience} · ${article.readTime}`,
      '',
      article.summary,
      '',
      'Key takeaways:',
      ...article.keyTakeaways.map((t) => `- ${t}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="cdg-reader-view" aria-label={article.title}>
      <div className="cdg-reader-view__topbar">
        <button type="button" className="cdg-back-btn" onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to all resources</span>
        </button>

        <div className="cdg-reader-view__tools">
          <button
            type="button"
            className="cdg-hub-action-btn"
            aria-pressed={isSaved}
            onClick={() => onToggleSave(article.id)}
          >
            <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
          <button type="button" className="cdg-hub-action-btn" onClick={handleCopyBrief}>
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            <span>{copied ? 'Copied brief' : 'Copy summary'}</span>
          </button>
        </div>
      </div>

      <header className="cdg-reader-view__head">
        <div className="cdg-reader-view__meta mono">
          <span>{article.category}</span>
          <span>·</span>
          <span>For {article.audience}</span>
          <span>·</span>
          <span className="cdg-inline-ic">
            <Clock size={13} aria-hidden="true" />
            {article.readTime}
          </span>
          <span>·</span>
          <span>{article.publishedDate}</span>
        </div>

        <h1>{article.title}</h1>
        <p className="cdg-reader-view__lead">{article.summary}</p>
      </header>

      <figure className="cdg-reader-view__hero">
        <SafeImage src={HUB_IMAGES[article.coverImage]} alt={article.title} loading="eager" />
      </figure>

      <div className="cdg-reader-view__grid">
        <div className="cdg-reader-view__content">
          {article.sections.map((sec) => (
            <section key={sec.heading} className="cdg-reader-section">
              <h2>{sec.heading}</h2>
              {sec.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {sec.bullets && (
                <ul className="cdg-check-list">
                  {sec.bullets.map((b) => (
                    <li key={b}>
                      <Check size={15} aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <aside className="cdg-reader-view__aside" aria-label="Article takeaways">
          <div className="cdg-takeaway-card">
            <h3>Key takeaways</h3>
            <ul className="cdg-check-list">
              {article.keyTakeaways.map((point) => (
                <li key={point}>
                  <Check size={14} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="cdg-takeaway-card__tags">
              {article.tags.map((t) => (
                <span key={t} className="cdg-tag-chip">
                  {t}
                </span>
              ))}
            </div>
            <button
              type="button"
              className="btn cdg-takeaway-card__cta"
              onClick={() => onNavigate('/planner')}
            >
              <span>Plan a session on this topic</span>
            </button>
          </div>
        </aside>
      </div>
    </article>
  );
}

interface PhotoLightboxProps {
  visit: CampusVisitItem;
  initialIndex: number;
  onClose: () => void;
  onPlanVisit: () => void;
}

export function PhotoLightbox({
  visit,
  initialIndex,
  onClose,
  onPlanVisit,
}: PhotoLightboxProps) {
  const [index, setIndex] = useState(initialIndex);
  const total = visit.gallery.length;
  const current = visit.gallery[index] || visit.gallery[0];

  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex, visit.id]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
      if (ev.key === 'ArrowRight') setIndex((i) => wrapIndex(i, 1, total));
      if (ev.key === 'ArrowLeft') setIndex((i) => wrapIndex(i, -1, total));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, total]);

  return (
    <div
      className="cdg-modal-backdrop cdg-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${visit.title} photo gallery`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cdg-lightbox">
        <div className="cdg-lightbox__head">
          <div>
            <p className="cdg-lightbox__kicker mono">
              <MapPin size={13} aria-hidden="true" />
              <span>{visit.city} Hub · {visit.format}</span>
            </p>
            <h2>{visit.title}</h2>
          </div>
          <button
            type="button"
            className="cdg-modal-close"
            onClick={onClose}
            aria-label="Close gallery"
          >
            <X size={18} />
          </button>
        </div>

        <div className="cdg-lightbox__stage">
          <SafeImage src={HUB_IMAGES[current.image]} alt={current.caption} loading="eager" />
          {total > 1 && (
            <>
              <button
                type="button"
                className="cdg-lightbox__nav is-prev"
                aria-label="Previous photo"
                onClick={() => setIndex((i) => wrapIndex(i, -1, total))}
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                className="cdg-lightbox__nav is-next"
                aria-label="Next photo"
                onClick={() => setIndex((i) => wrapIndex(i, 1, total))}
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}
          <span className="cdg-lightbox__counter mono">
            {index + 1} / {total}
          </span>
        </div>

        <div className="cdg-lightbox__caption">
          <div>
            <span className="cdg-tag-chip">{current.track}</span>
            <p>{current.caption}</p>
          </div>
          <button type="button" className="btn" onClick={onPlanVisit}>
            <span>Plan a campus visit</span>
          </button>
        </div>

        <div className="cdg-lightbox__thumbs" role="group" aria-label="Gallery thumbnails">
          {visit.gallery.map((item, i) => (
            <button
              key={`${visit.id}-${item.image}-${i}`}
              type="button"
              className={`cdg-lightbox__thumb${i === index ? ' is-active' : ''}`}
              aria-label={`View photo ${i + 1}: ${item.track}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <img src={HUB_IMAGES[item.image]} alt="" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
