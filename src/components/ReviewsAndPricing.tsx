import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { HUB_TEASERS, PARTNERSHIPS, WHY_LEARN_ITEMS } from '../data/cdg';
import { parseInternalHref, type RoutePath } from '../utils/cdg';
import { HubBookplateArt, WhyPillarIcon } from './ScholarMotifs';

interface ReviewsAndPricingProps {
  onNavigate: (path: RoutePath, hash?: string) => void;
}

export function ReviewsAndPricing({ onNavigate }: ReviewsAndPricingProps) {
  const [period, setPeriod] = useState<'single' | 'annual'>('single');
  const segRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<'single' | 'annual', HTMLButtonElement | null>>({
    single: null,
    annual: null,
  });

  useEffect(() => {
    const seg = segRef.current;
    if (!seg) return;
    const syncThumb = () => {
      const active = btnRefs.current[period];
      if (!active) return;
      seg.style.setProperty('--x', `${active.offsetLeft}px`);
      seg.style.setProperty('--w', `${active.offsetWidth}px`);
      seg.classList.add('has-thumb');
    };
    syncThumb();
    const ro = new ResizeObserver(syncThumb);
    ro.observe(seg);
    return () => ro.disconnect();
  }, [period]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const parsed = parseInternalHref(href);
    if (!parsed) return;
    e.preventDefault();
    onNavigate(parsed.path, parsed.hash);
  };

  return (
    <>
      <section id="reviews" className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cdg-gated" data-reveal>
            <div>
              <p className="eyebrow">Reviews &amp; testimonials</p>
              <h2 className="h2" style={{ marginTop: 10 }}>
                Verified voices, <em>reserved</em> for your design
              </h2>
              <p className="lead" style={{ marginTop: 16 }}>
                No fabricated reviews or star ratings are displayed. This section slot is
                held cleanly for the reviews layout and verified testimonials you plan to
                share.
              </p>
            </div>
            <div className="cdg-gated__meta">
              <strong>Design specification pending (Gate G2)</strong>
              <span>Final section placement, review cards, and verified student/faculty quotes will be plugged in directly once you provide them.</span>
            </div>
          </div>
        </div>
      </section>

      <section id="partners" className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="shead">
            <div className="shead__main">
              <p className="eyebrow">Partnership opportunities</p>
              <h2 className="h2" data-split>
                Built for <em>colleges</em>, sponsors &amp; teams
              </h2>
            </div>
            <div className="shead__side" data-reveal>
              <p className="lead">
                Exact sponsorship, fee, and cohort terms are customized by format, city,
                and scope during planning.
              </p>
              <div>
                <div
                  ref={segRef}
                  className="seg"
                  role="group"
                  aria-label="Partnership cycle"
                  data-toggle
                >
                  <button
                    ref={(el) => {
                      btnRefs.current.single = el;
                    }}
                    type="button"
                    aria-pressed={period === 'single'}
                    data-period="single"
                    onClick={() => setPeriod('single')}
                  >
                    Single event
                  </button>
                  <button
                    ref={(el) => {
                      btnRefs.current.annual = el;
                    }}
                    type="button"
                    aria-pressed={period === 'annual'}
                    data-period="annual"
                    onClick={() => setPeriod('annual')}
                  >
                    Annual partner
                  </button>
                </div>
                <span className="seg__save">Custom scope per institution</span>
              </div>
            </div>
          </div>

          <div className="plans" data-receipts>
            {PARTNERSHIPS.map((plan) => (
              <div key={plan.no} className="printer">
                <div className="printer__clip">
                  <article className={`receipt${plan.hi ? ' receipt--hi' : ''}`}>
                    <p className="receipt__top mono">
                      <span className="receipt__brand">
                        <span className="receipt__mark">
                          <svg aria-hidden="true">
                            <use href="#i-cdg" />
                          </svg>
                        </span>
                        Ctrl+Data+Grow
                      </span>
                      <span>{plan.no}</span>
                    </p>
                    <p className="receipt__meta">
                      <span>Partner brief</span>
                      <span>{plan.metaRight}</span>
                    </p>
                    {plan.badge ? (
                      <div className="receipt__head">
                        <h3 className="receipt__name">{plan.name}</h3>
                        <span className="receipt__badge">
                          <span>
                            <svg aria-hidden="true">
                              <use href="#i-spark" />
                            </svg>
                          </span>
                          {plan.badge}
                        </span>
                      </div>
                    ) : (
                      <h3 className="receipt__name">{plan.name}</h3>
                    )}
                    <p className="receipt__for">{plan.forText}</p>
                    <p className="receipt__price">
                      <span
                        className="receipt__num"
                        data-single={plan.single}
                        data-annual={plan.annual}
                      >
                        {period === 'single' ? plan.single : plan.annual}
                      </span>
                      <span
                        className="receipt__per"
                        data-single={plan.singleSub}
                        data-annual={plan.annualSub}
                      >
                        {period === 'single' ? plan.singleSub : plan.annualSub}
                      </span>
                    </p>
                    <div className="receipt__rule"></div>
                    <ul className="receipt__items mono">
                      {plan.items.map(([k, v]) => (
                        <li key={k}>
                          <span>{k}</span>
                          <i></i>
                          <b>{v}</b>
                        </li>
                      ))}
                    </ul>
                    <div className="receipt__rule"></div>
                    <p className="receipt__total mono">
                      <span>{plan.totalLabel}</span>
                      <span>{plan.totalValue}</span>
                    </p>
                    <a
                      className={plan.hi ? 'btn' : 'btn btn--ghost'}
                      href={plan.href}
                      onClick={(e) => handleLinkClick(e, plan.href)}
                    >
                      {plan.cta}
                      <span className="btn__ic">
                        <svg aria-hidden="true">
                          <use href="#i-arrow" />
                        </svg>
                      </span>
                    </a>
                    <div className="receipt__foot">
                      <span className="receipt__thanks">Bridging campus &amp; industry</span>
                      <span className="emo" aria-hidden="true">
                        <svg>
                          <use href={plan.emo} />
                        </svg>
                      </span>
                    </div>
                  </article>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="why-us" className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="shead">
            <div className="shead__main">
              <p className="eyebrow">Why learn with us</p>
              <h2 className="h2" data-split>
                Practical habits, <em>not</em> passive slides
              </h2>
            </div>
            <div className="shead__side">
              <p className="lead" data-reveal>
                Explore our dedicated knowledge hubs for reading lists, micro-resources,
                and campus visit milestones.
              </p>
            </div>
          </div>

          <ul className="cdg-why-grid" data-reveal="stagger">
            {WHY_LEARN_ITEMS.map((item, i) => (
              <li key={item.title} className="cdg-why-card">
                <WhyPillarIcon index={i} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>

          <div className="cdg-hubs-grid" data-reveal="stagger">
            {HUB_TEASERS.map((hub) => (
              <article
                key={hub.route}
                className="cdg-hub-card"
                style={{ '--tone': hub.tone } as CSSProperties}
              >
                <HubBookplateArt route={hub.route} variant="watermark" />
                <p className="eyebrow">{hub.eyebrow}</p>
                <h3>{hub.title}</h3>
                <p>{hub.text}</p>
                <div>
                  <a
                    className="btn"
                    href={hub.route}
                    onClick={(e) => handleLinkClick(e, hub.route)}
                  >
                    {hub.cta}
                    <span className="btn__ic">
                      <svg aria-hidden="true">
                        <use href="#i-arrow" />
                      </svg>
                    </span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
