import { CDG_IMAGES, HERO_SIDES } from '../data/cdg';
import { CdgMascotSvg } from './CdgMascot';
import { SafeImage } from './SafeImage';

export function Hero() {
  return (
    <section className="hero" data-hero>
      <div className="hero__stage">
        <div className="hero__fx" data-fx aria-hidden="true">
          <div className="fx-item fx-rings" />

          <div className="fx-item fx-tooth" data-depth=".03">
            <CdgMascotSvg idPrefix="fx" />
          </div>

          {/* Floating stylus & terminal keycap prop replacing the toothbrush */}
          <div className="fx-item fx-brush" data-depth="-.024">
            <div className="fx-brush__in">
              <svg viewBox="0 0 210 110" overflow="visible">
                <g transform="rotate(-10 105 55)">
                  <rect
                    x="16"
                    y="44"
                    width="126"
                    height="22"
                    rx="11"
                    style={{ fill: 'var(--hi)' }}
                  />
                  <rect className="fx-o" x="16" y="44" width="126" height="22" rx="11" />
                  <circle cx="38" cy="55" r="2.6" fill="var(--ink)" />
                  <circle cx="50" cy="55" r="2.6" fill="var(--ink)" />
                  <circle cx="62" cy="55" r="2.6" fill="var(--ink)" />
                  <rect
                    x="138"
                    y="32"
                    width="46"
                    height="46"
                    rx="12"
                    style={{ fill: 'var(--paper)' }}
                  />
                  <rect className="fx-o" x="138" y="32" width="46" height="46" rx="12" />
                  <path
                    d="M152 49l8 6-8 6M164 62h9"
                    fill="none"
                    stroke="var(--accent-ink)"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M128 24l12-4 2 10"
                    fill="none"
                    stroke="var(--coral)"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              </svg>
            </div>
          </div>

          <div className="fx-item fx-ticket" data-depth="-.018">
            <div className="fx-ticket__in">
              <span>Campus hubs</span>
              <b>Vizag · Hyd · Blr</b>
            </div>
          </div>

          <div className="fx-item fx-spark fx-spark--1" data-depth=".02">
            <svg viewBox="0 0 24 24">
              <use href="#i-spark" />
            </svg>
          </div>
          <div className="fx-item fx-spark fx-spark--2" data-depth="-.02">
            <svg viewBox="0 0 24 24">
              <use href="#i-spark" />
            </svg>
          </div>
          <div className="fx-item fx-spark fx-spark--3" data-depth=".016">
            <svg viewBox="0 0 24 24">
              <use href="#i-spark" />
            </svg>
          </div>
        </div>

        <div className="wrap hero__top">
          <h1 className="hero__title">
            Bring <em>industry</em> into every campus
          </h1>
          <div className="hero__sub">
            <p className="lead">
              Connecting technical colleges, universities, and student chapters with
              verified senior engineers for talks, workshops, labs, and hackathons.
            </p>
            <div className="hero__btns">
              <a className="btn" href="#plan">
                Plan a session
                <span className="btn__ic">
                  <svg aria-hidden="true">
                    <use href="#i-arrow" />
                  </svg>
                </span>
              </a>
              <a className="btn btn--ghost" href="#domains">
                Explore domains
              </a>
            </div>
          </div>
        </div>

        <div className="hero__deck">
          <div className="arch-slot" aria-hidden="true"></div>

          <div className="chip chip--a" data-chip="-.75">
            <div className="chip__in">
              <span className="chip__cal" style={{ background: 'color-mix(in oklab, var(--on-teal) 14%, transparent)', color: 'var(--hi)' }}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                </svg>
              </span>
              <span className="chip__meta">
                <b style={{ fontSize: 15, letterSpacing: '-.02em' }}>Talks &amp; Labs</b>
                <span>Verified leaders</span>
              </span>
            </div>
          </div>

          <div className="chip chip--c" data-chip=".75">
            <div className="chip__in">
              <span className="chip__cal">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="16" rx="4" />
                  <path d="M3 10h18M8 3v4M16 3v4" />
                </svg>
              </span>
              <span className="chip__meta">
                <span className="chip__k">Engagement formats</span>
                <b>12 Campus Tracks</b>
              </span>
            </div>
          </div>

          {HERO_SIDES.map((s) => (
            <figure key={s.cls} className={s.cls} data-chip={s.chip}>
              <div className="side__in" data-depth={s.depth}>
                <SafeImage
                  src={s.src}
                  alt={s.alt}
                  width={s.width}
                  height={s.height}
                  loading="eager"
                />
                {s.tag ? <span className="side__tag">{s.tag}</span> : null}
              </div>
            </figure>
          ))}
        </div>

        <div className="arch">
          <SafeImage
            src={CDG_IMAGES.heroCampus}
            alt="Bright modern engineering auditorium during a live technology workshop"
            width={1600}
            height={1200}
            loading="eager"
            fetchPriority="high"
          />
          <div className="arch__veil"></div>
          <div className="arch__text">
            <h2 className="arch__title">
              Real engineering. Hands-on labs. <em>Zero</em> outdated slides.
            </h2>
            <p className="arch__lead">
              Built as a bridge between academic institutions and corporate ecosystems
              across Visakhapatnam, Hyderabad, and Bengaluru.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
