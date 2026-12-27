import { CDG_IMAGES, TRUST_ITEMS } from '../data/cdg';
import { CDG_CONTACT } from '../data/contact';
import { SafeImage } from './SafeImage';

export function TrustAndStatement() {
  return (
    <>
      <section className="trust" aria-label="Core offerings">
        <div className="trust__row" data-marquee>
          <ul className="trust__track">
            {TRUST_ITEMS.map((item, i) => (
              <li key={item}>
                {item}
                <svg aria-hidden="true">
                  <use href={['#m-book', '#m-bulb', '#m-node', '#m-cap'][i % 4]} />
                </svg>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="say">
        <div className="wrap">
          <p className="say__text" data-ink>
            We built Ctrl+Data+Grow to bridge{' '}
            <span className="pill-img">
              <SafeImage
                src={CDG_IMAGES.workshopCollab}
                alt="Students collaborating with an industry mentor"
                width={120}
                height={52}
              />
            </span>{' '}
            academic classrooms with real corporate engineering. Every session pairs
            colleges with verified senior leaders and practical{' '}
            <span className="pill-img">
              <SafeImage
                src={CDG_IMAGES.aiSystems}
                alt="System architecture diagrams sketched on glass"
                width={120}
                height={52}
              />
            </span>{' '}
            hands-on learning.
          </p>
          <div className="say__foot" data-reveal>
            <div className="sign">
              <span
                className="cdg-monogram__circle"
                style={{ width: 54, height: 54, fontSize: 16 }}
                aria-hidden="true"
              >
                CDG
              </span>
              <p>
                <b>{CDG_CONTACT.founder}</b>
                <span>
                  {CDG_CONTACT.founderRole}, {CDG_CONTACT.organization} · Portrait pending
                </span>
              </p>
            </div>
            <a className="btn btn--ghost" href="#process">
              How we teach
              <span className="btn__ic">
                <svg aria-hidden="true">
                  <use href="#i-arrow" />
                </svg>
              </span>
            </a>
          </div>
        </div>

        {/* Architect's drafting pencil sketching the learning journey ribbon */}
        <div className="paste" data-paste aria-hidden="true">
          <svg viewBox="0 0 1440 250">
            {/* Editorial ink-and-gold scholar's path */}
            <path
              className="paste__l"
              pathLength={1}
              d="M-70 96C90 20 210 30 340 104S600 214 760 132 990 34 1120 118"
              strokeWidth="12"
              style={{ stroke: 'var(--ink)' }}
            />
            <path
              className="paste__l"
              pathLength={1}
              d="M-70 96C90 20 210 30 340 104S600 214 760 132 990 34 1120 118"
              strokeWidth="7"
              style={{ stroke: 'var(--teal)' }}
            />
            <path
              className="paste__l"
              pathLength={1}
              d="M-70 96C90 20 210 30 340 104S600 214 760 132 990 34 1120 118"
              strokeWidth="2.2"
              style={{ stroke: 'var(--butter)' }}
            />
            {/* Crafted drafting pencil drawing forward along the path */}
            <g className="paste__tube">
              <g className="paste__body" transform="rotate(-24)">
                {/* Graphite tip meeting the drawn line */}
                <path d="M0 0L12 -5V5Z" style={{ fill: 'var(--ink)' }} />
                {/* Sharpened wood cone */}
                <path
                  d="M0 0L32 -14V14Z"
                  style={{ fill: 'var(--paper)' }}
                  stroke="var(--ink)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <path d="M0 0L11 -4.8V4.8Z" style={{ fill: 'var(--ink)' }} />
                {/* Painted hexagonal pencil barrel */}
                <rect
                  x="32"
                  y="-14"
                  width="124"
                  height="28"
                  style={{ fill: 'var(--butter)' }}
                  stroke="var(--ink)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                {/* Top & bottom bevel shading lines */}
                <path d="M32 -5H156M32 5H156" stroke="var(--ink)" strokeWidth="1.4" opacity="0.28" />
                {/* Crisp subtle brand band on pencil */}
                <rect
                  x="64"
                  y="-14"
                  width="64"
                  height="28"
                  style={{ fill: 'var(--teal)' }}
                  stroke="var(--ink)"
                  strokeWidth="2.2"
                />
                <text className="paste__label" x="76" y="5">
                  learn
                </text>
                {/* Metal ferrule */}
                <rect
                  x="156"
                  y="-14"
                  width="18"
                  height="28"
                  style={{ fill: 'var(--paper)' }}
                  stroke="var(--ink)"
                  strokeWidth="2.4"
                />
                <path d="M162 -14V14M168 -14V14" stroke="var(--ink)" strokeWidth="1.3" opacity="0.4" />
                {/* Soft coral eraser cap */}
                <path
                  d="M174 -14H188C194 -14 198 -9 198 0C198 9 194 14 188 14H174Z"
                  style={{ fill: 'var(--coral)' }}
                  stroke="var(--ink)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          </svg>
        </div>
      </section>
    </>
  );
}
