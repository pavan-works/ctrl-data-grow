import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ENGAGEMENT_CATALOG,
  ENGAGEMENT_GROUPS,
  INDUSTRY_TO_CAMPUS_FLOW,
  PROCESS_IMAGES,
  PROCESS_STEPS,
  type EngagementFormat,
} from '../data/cdg';
import { SafeImage } from './SafeImage';

export function CareAndVisit() {
  const [activeGroup, setActiveGroup] = useState<EngagementFormat['group']>('Talks & Labs');
  const [openIdx, setOpenIdx] = useState(0);
  const segRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Partial<Record<EngagementFormat['group'], HTMLButtonElement | null>>>({});

  const visibleFormats = useMemo(
    () => ENGAGEMENT_CATALOG.filter((item) => item.group === activeGroup),
    [activeGroup],
  );

  useEffect(() => {
    const seg = segRef.current;
    if (!seg) return;
    const syncThumb = () => {
      const active = btnRefs.current[activeGroup];
      if (!active) return;
      seg.style.setProperty('--x', `${active.offsetLeft}px`);
      seg.style.setProperty('--w', `${active.offsetWidth}px`);
      seg.classList.add('has-thumb');
    };
    syncThumb();
    const ro = new ResizeObserver(syncThumb);
    ro.observe(seg);
    return () => ro.disconnect();
  }, [activeGroup]);

  const handleGroupChange = (group: EngagementFormat['group']) => {
    setActiveGroup(group);
    setOpenIdx(0);
  };

  return (
    <>
      <section id="engagement" className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="shead">
            <div className="shead__main">
              <p className="eyebrow">Engagement catalog</p>
              <h2 className="h2" data-split>
                Twelve ways to bring <em>industry</em> to campus
              </h2>
            </div>
            <div className="shead__side">
              <p className="lead" data-reveal>
                Guest lectures, hands-on architecture labs, build sprints, and chapter
                showcases tailored to your batch and calendar.
              </p>
            </div>
          </div>

          <div className="cdg-eng-tabs" data-reveal>
            <div
              ref={segRef}
              className="seg"
              role="tablist"
              aria-label="Engagement categories"
            >
              {ENGAGEMENT_GROUPS.map((group) => (
                <button
                  key={group}
                  ref={(el) => {
                    btnRefs.current[group] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={activeGroup === group}
                  aria-pressed={activeGroup === group}
                  onClick={() => handleGroupChange(group)}
                >
                  {group}
                </button>
              ))}
            </div>
            <span className="cdg-eng-note">
              Showing 4 of 12 formats · Final official titles pending confirmation
            </span>
          </div>

          <ul className="strips" data-strips data-reveal="rise">
            {visibleFormats.map((s, i) => {
              const isOpen = openIdx === i;
              return (
                <li
                  key={s.id}
                  className={`strip${isOpen ? ' is-open' : ''}`}
                  style={{ '--tone': s.tone } as CSSProperties}
                  onMouseEnter={() => {
                    if (window.matchMedia('(hover:hover)').matches) setOpenIdx(i);
                  }}
                >
                  <SafeImage
                    src={s.img}
                    alt={s.alt}
                    width={1100}
                    height={900}
                    loading="lazy"
                  />
                  <button
                    className="strip__btn"
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(i)}
                  >
                    <span className="sr">Expand {s.name}</span>
                  </button>
                  <span className="strip__label" aria-hidden="true">
                    {s.label}
                  </span>
                  <span className="strip__age">{s.meta}</span>
                  <div className="strip__body">
                    <h3 className="strip__name">{s.name}</h3>
                    <p>{s.text}</p>
                    <ul className="strip__chips">
                      {s.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="process" className="sec" style={{ paddingTop: 0 }} data-visit>
        <div className="wrap">
          <div className="shead">
            <div className="shead__main">
              <p className="eyebrow">How we teach</p>
              <h2 className="h2" data-split>
                The standard <em>process</em> we follow
              </h2>
            </div>
            <div className="shead__side">
              <p className="lead" data-reveal>
                One clear path from institutional brief to hands-on delivery and curated
                post-session micro-resources.
              </p>
            </div>
          </div>
          <div className="visit__in">
            <div className="visit__media">
              {PROCESS_IMAGES.map((im) => (
                <figure key={im.alt} className="visit__img">
                  <SafeImage
                    src={im.src}
                    alt={im.alt}
                    width={1200}
                    height={1400}
                    loading="lazy"
                  />
                </figure>
              ))}
              <div className="ruler" aria-hidden="true">
                <span className="ruler__ticks"></span>
                <span className="ruler__fill"></span>
                <span className="ruler__thumb">0%</span>
              </div>
              <p className="visit__num" aria-hidden="true">
                <span className="visit__now">01</span>
                <small> / 04</small>
              </p>
            </div>
            <ol className="visit__steps">
              {PROCESS_STEPS.map((st, idx) => (
                <li key={st.title} className={`vstep${idx === 0 ? ' is-on' : ''}`}>
                  <span className="vstep__time">{st.time}</span>
                  <h3 className="vstep__title">{st.title}</h3>
                  <p>{st.text}</p>
                  <ul>
                    {st.bullets.map((b) => (
                      <li key={b}>
                        <span className="tick">
                          <svg>
                            <use href="#i-check" />
                          </svg>
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="industry-to-campus" className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="shead">
            <div className="shead__main">
              <p className="eyebrow">Industry to campus</p>
              <h2 className="h2" data-split>
                How we bring <em>practitioners</em> in
              </h2>
            </div>
            <div className="shead__side">
              <p className="lead" data-reveal>
                Structured end-to-end coordination across faculty leads, student chapters,
                and verified industry mentors.
              </p>
            </div>
          </div>

          <ol className="cdg-flow-grid" data-reveal="stagger">
            {INDUSTRY_TO_CAMPUS_FLOW.map((step) => (
              <li key={step.no} className="cdg-flow-card">
                <span className="cdg-flow-no mono">{step.no}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
