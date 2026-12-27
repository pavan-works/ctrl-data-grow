import { CDG_IMAGES, HERO_SIDES } from '../data/cdg';
import { type RoutePath } from '../utils/cdg';
import { CdgMascotSvg } from './CdgMascot';
import { SafeImage } from './SafeImage';

interface HeroProps {
  onNavigate: (path: RoutePath, hash?: string) => void;
}

export function Hero({ onNavigate }: HeroProps) {
  return (
    <section className="hero" data-hero>
      <div className="hero__stage">
        <div className="hero__fx" data-fx aria-hidden="true">
          <div className="fx-item fx-rings" />

          <div className="fx-item fx-mascot" data-depth=".03">
            <CdgMascotSvg idPrefix="fx" />
          </div>

          {/* Floating open field notebook, idea lightbulb sketch & drafting pencil */}
          <div className="fx-item fx-brush" data-depth="-.024">
            <div className="fx-brush__in">
              <svg viewBox="0 0 228 156" overflow="visible">
                <g>
                  {/* Soft offset shadow */}
                  <rect
                    x="18"
                    y="28"
                    width="178"
                    height="112"
                    rx="14"
                    style={{ fill: 'var(--teal)' }}
                    opacity="0.16"
                  />
                  {/* Hardcover cloth binding */}
                  <rect
                    x="12"
                    y="22"
                    width="178"
                    height="112"
                    rx="14"
                    style={{ fill: 'var(--teal)' }}
                    stroke="var(--ink)"
                    strokeWidth="2.4"
                  />
                  {/* Left & right open pages */}
                  <path
                    d="M20 30H96C99 30 101 32 101 36V124C92 121 38 121 20 124Z"
                    style={{ fill: 'var(--paper)' }}
                    stroke="var(--ink)"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M182 30H106C103 30 101 32 101 36V124C110 121 164 121 182 124Z"
                    style={{ fill: 'var(--paper)' }}
                    stroke="var(--ink)"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  {/* Coral bookmark ribbon */}
                  <path
                    d="M101 118V146L95 141L89 146V118Z"
                    style={{ fill: 'var(--coral)' }}
                    stroke="var(--ink)"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  {/* Left page: ruled notebook lines & mini geometric study mark */}
                  <path
                    d="M34 50H84M34 64H78M34 78H86M34 92H72M34 106H62"
                    fill="none"
                    style={{ stroke: 'var(--ink)' }}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    opacity="0.28"
                  />
                  <circle cx="78" cy="105" r="7" style={{ fill: 'var(--hi)' }} stroke="var(--ink)" strokeWidth="1.8" />

                  {/* Right page: warm lightbulb idea sketch */}
                  <g transform="translate(141 74)">
                    {/* Soft glowing halo */}
                    <circle cx="0" cy="-6" r="23" style={{ fill: 'var(--butter)' }} opacity="0.55" />
                    {/* Idea rays */}
                    <path
                      d="M0 -34V-28M-22 -24L-18 -20M22 -24L18 -20M-28 -6H-22M28 -6H22"
                      fill="none"
                      style={{ stroke: 'var(--coral)' }}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    {/* Bulb glass */}
                    <path
                      d="M-11 10C-15 6 -16 0 -16 -6A16 16 0 1 1 16 -6C16 0 15 6 11 10L9 16H-9Z"
                      style={{ fill: 'var(--hi)' }}
                      stroke="var(--ink)"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    {/* Filament */}
                    <path
                      d="M-4 14V4L0 -2L4 4V14"
                      fill="none"
                      stroke="var(--ink)"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Bulb screw base */}
                    <rect
                      x="-7"
                      y="16"
                      width="14"
                      height="9"
                      rx="3"
                      style={{ fill: 'var(--teal)' }}
                      stroke="var(--ink)"
                      strokeWidth="2"
                    />
                  </g>

                  {/* Architect's drafting pencil resting across upper corner */}
                  <g transform="translate(154 24) rotate(-36)">
                    {/* Eraser */}
                    <rect x="-12" y="-7" width="16" height="14" rx="4" style={{ fill: 'var(--coral)' }} stroke="var(--ink)" strokeWidth="2" />
                    {/* Metal ferrule */}
                    <rect x="0" y="-7" width="10" height="14" style={{ fill: 'var(--paper)' }} stroke="var(--ink)" strokeWidth="2" />
                    {/* Barrel */}
                    <rect x="10" y="-7" width="54" height="14" style={{ fill: 'var(--butter)' }} stroke="var(--ink)" strokeWidth="2" />
                    <path d="M10 0H64" stroke="var(--ink)" strokeWidth="1.2" opacity="0.28" />
                    {/* Sharpened wood tip */}
                    <path d="M64 -7L82 0L64 7Z" style={{ fill: 'var(--paper)' }} stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
                    <path d="M75 -2.7L82 0L75 2.7Z" style={{ fill: 'var(--ink)' }} />
                  </g>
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
              <a
                className="btn"
                href="/planner"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/planner');
                }}
              >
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
