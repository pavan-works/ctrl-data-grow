import type { CSSProperties } from 'react';
import { DOMAINS } from '../data/cdg';
import { pad2, parseInternalHref, type RoutePath } from '../utils/cdg';
import { SafeImage } from './SafeImage';

interface TreatmentsProps {
  onNavigate: (path: RoutePath, hash?: string) => void;
}

export function Treatments({ onNavigate }: TreatmentsProps) {
  const total = pad2(DOMAINS.length);
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const parsed = parseInternalHref(href);
    if (!parsed) return;
    e.preventDefault();
    onNavigate(parsed.path, parsed.hash);
  };
  return (
    <section id="domains" className="treat">
      <div className="treat__pin">
        <div className="wrap shead">
          <div className="shead__main">
            <p className="eyebrow">Domains</p>
            <h2 className="h2" data-split>
              Core tech domains, <em>industry</em> ready
            </h2>
          </div>
          <div className="shead__side">
            <p className="lead">
              Hands-on sessions across modern stacks, architecture, analytics, and
              agentic AI — led by active practitioners.
            </p>
            <div className="treat__meta" aria-hidden="true">
              <span className="treat__now">01</span>
              <span className="treat__bar">
                <i></i>
              </span>
              <span>{total}</span>
            </div>
          </div>
        </div>

        <div className="treat__track" data-htrack>
          {DOMAINS.map((d) => (
            <article
              key={d.no}
              className="tcard"
              style={{ '--tone': d.tone } as CSSProperties}
            >
              <figure className="tcard__media">
                <SafeImage src={d.img} alt={d.alt} width={900} height={600} />
                <span className="tcard__no">{d.no}</span>
                <span className="tcard__tag">{d.tag}</span>
              </figure>
              <div className="tcard__body">
                <h3 className="tcard__title">{d.title}</h3>
                <p className="tcard__text">{d.text}</p>
                <div className="tcard__foot">
                  <p className="tcard__price">
                    <small>{d.metaSmall}</small>
                    {d.meta}
                  </p>
                  <a
                    className="tcard__go"
                    href={d.href}
                    aria-label={d.aria}
                    onClick={(e) => handleLinkClick(e, d.href)}
                  >
                    {d.cta}
                  </a>
                </div>
              </div>
            </article>
          ))}
          <article className="tcard tcard--cta">
            <h3 className="tcard__title">
              Not sure which domain fits your <em>batch?</em>
            </h3>
            <p className="tcard__text">
              Share your department syllabus, semester level, and session duration.
              We&apos;ll help match the right domain and verified industry speaker.
            </p>
            <a
              className="btn btn--light"
              href="/planner"
              onClick={(e) => handleLinkClick(e, '/planner')}
            >
              Plan a session
              <span className="btn__ic">
                <svg aria-hidden="true">
                  <use href="#i-arrow" />
                </svg>
              </span>
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
