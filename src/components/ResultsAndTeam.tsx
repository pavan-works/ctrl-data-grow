import type { CSSProperties } from 'react';
import { MENTORS, WAIT_SPARK_HEIGHTS } from '../data/cdg';
import { MentorDomainWatermark } from './ScholarMotifs';

export function ResultsAndTeam() {
  return (
    <>
      <section id="impact" className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="shead">
            <div className="shead__main">
              <p className="eyebrow">Organizational impact</p>
              <h2 className="h2" data-split>
                Built for <em>measurable</em> campus growth
              </h2>
            </div>
            <div className="shead__side">
              <p className="lead" data-reveal>
                Only verified facts from ctrldatagrow.in are displayed here. Participant
                counts and survey ratings will be published once verified.
              </p>
            </div>
          </div>

          <div className="bento" data-reveal="stagger">
            <article className="bx bx--rating tix-x">
              <div className="bx__head">
                <div className="stars" aria-label="Survey feedback pending">
                  {Array.from({ length: 5 }, (_, i) => (
                    <svg key={i}>
                      <use href="#i-star" />
                    </svg>
                  ))}
                </div>
                <span className="stamp">Survey pending</span>
              </div>
              <div>
                <p className="bx__big">TBD</p>
                <p className="bx__label">
                  Verified learner feedback metrics &amp; partner quotes awaiting release
                </p>
              </div>
              <blockquote className="bx__quote">
                &ldquo;Verified college and student testimonials will be added here without
                fabricated quotes.&rdquo;
                <span>[CONTENT NEEDED — Verified feedback]</span>
              </blockquote>
            </article>

            <article className="bx bx--ring">
              <div className="bx__top">
                <div>
                  <span className="pill">Active hubs</span>
                  <p className="bx__title">Tech cities</p>
                </div>
                <div className="ringbox" data-ring>
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <circle
                      className="ring__bg"
                      cx="60"
                      cy="60"
                      r="50"
                      pathLength={100}
                    />
                    <mask id="ring-m">
                      <circle
                        className="ring__m"
                        cx="60"
                        cy="60"
                        r="50"
                        pathLength={100}
                        style={{ '--v': 100 } as CSSProperties}
                      />
                    </mask>
                    <circle
                      className="ring__fg"
                      cx="60"
                      cy="60"
                      r="50"
                      pathLength={100}
                      mask="url(#ring-m)"
                    />
                  </svg>
                  <span>3</span>
                </div>
              </div>
              <p className="bx__label perf">
                Visakhapatnam · Hyderabad · Bengaluru
              </p>
            </article>

            <article className="bx bx--count">
              <span className="punch" aria-hidden="true"></span>
              <div>
                <p className="bx__big" data-count="12">
                  12
                </p>
                <p className="bx__label">
                  Structured campus engagement formats across talks, labs, and builds
                </p>
              </div>
              <p className="emos" data-emos aria-hidden="true">
                {['#e-book', '#e-bulb', '#e-node', '#e-cap'].map((id) => (
                  <span key={id} className="emo" aria-hidden="true">
                    <svg>
                      <use href={id} />
                    </svg>
                  </span>
                ))}
              </p>
            </article>

            <article className="bx bx--wait tix-y">
              <div className="wait__stat">
                <span className="pill pill--ink">Focus tracks</span>
                <p className="bx__big">
                  <span data-count="6">6</span> core
                </p>
                <p className="bx__label">
                  AI, Agentic AI, Data, BI, Distributed Systems &amp; Platform Engineering
                </p>
              </div>
              <div className="wait__chart">
                <div className="spark" data-spark aria-hidden="true">
                  {WAIT_SPARK_HEIGHTS.map((h, i) => (
                    <i key={i} style={{ '--h': h } as CSSProperties} />
                  ))}
                </div>
                <p className="spark__lab">
                  <span>Theory</span>
                  <span>Ready</span>
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="mentors" className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="shead">
            <div className="shead__main">
              <p className="eyebrow">Trainers &amp; mentors</p>
              <h2 className="h2" data-split>
                Practitioners who <em>build</em> every day
              </h2>
            </div>
            <div className="shead__side">
              <p className="lead" data-reveal>
                Ctrl+Data+Grow connects campuses with verified senior industry leaders. More
                mentors will join the line as they are confirmed.
              </p>
            </div>
          </div>
          <div className="rope" data-rope aria-hidden="true">
            <svg></svg>
          </div>
          <div className="cdg-mentors-mobile-crest" aria-hidden="true">
            <span className="cdg-brain-badge">
              <img
                src="/images/mentors/mentorship-crest.webp"
                alt=""
                width={76}
                height={77}
                loading="lazy"
              />
            </span>
            <span>Mentorship &amp; open ideas</span>
          </div>
          <ul className="badges">
            {MENTORS.map((m) => (
              <li
                key={m.id}
                className={m.cls}
                style={{ '--tone': m.tone, '--lan': m.lan } as CSSProperties}
              >
                <div className="badge__body">
                  <svg className="badge__clasp" aria-hidden="true">
                    <use href="#i-clasp" />
                  </svg>
                  <div className="badge__card">
                    <div className="badge__band">
                      <span className="badge__org">
                        <svg aria-hidden="true">
                          <use href="#i-cdg" />
                        </svg>
                        Ctrl+Data+Grow
                      </span>
                      <span className="badge__kind">{m.kind}</span>
                    </div>
                    <div className={m.ribbons ? 'badge__media badge__media--ribbons' : 'badge__media'}>
                      <figure className="badge__photo">
                        {m.photo ? (
                          <img src={m.photo} alt={`Portrait of ${m.name}`} loading="lazy" />
                        ) : (
                          <div className="cdg-monogram">
                            <MentorDomainWatermark id={m.id} />
                            <span className="cdg-monogram__circle">{m.monogram}</span>
                            <span className="cdg-monogram__hint">Photo pending</span>
                          </div>
                        )}
                        <span className="badge__holo" title="Mentor verification slot">
                          <svg aria-hidden="true">
                            <use href="#i-check" />
                          </svg>
                        </span>
                      </figure>
                      {m.ribbons && (
                        <ul className="ribbons" aria-label={`Achievements of ${m.name}`}>
                          {m.ribbons.map((ribbon, i) => (
                            <li
                              key={ribbon.value}
                              className="ribbon"
                              style={
                                {
                                  '--satin': ribbon.colour,
                                  '--i': i,
                                  zIndex: m.ribbons!.length - i,
                                } as CSSProperties
                              }
                            >
                              <a href={ribbon.href} target="_blank" rel="noopener noreferrer">
                                <strong>{ribbon.value}</strong> <span>{ribbon.label}</span>
                                <span className="sr"> (opens in a new tab)</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <h3 className="badge__name">{m.name}</h3>
                    <p className="badge__role">{m.role}</p>
                    <ul className="badge__langs">
                      {m.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                    <div className="badge__foot" aria-hidden="true">
                      <span className="badge__code"></span>
                      <span className="badge__id mono">{m.id}</span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
