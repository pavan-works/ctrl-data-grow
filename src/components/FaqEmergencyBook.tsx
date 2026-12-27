import { useState } from 'react';
import { FAQS, FAST_RESPONSE_ITEMS } from '../data/cdg';
import { CDG_CONTACT } from '../data/contact';
import { parseInternalHref, type RoutePath } from '../utils/cdg';
import { ContactSection } from './ContactSection';
import { FaqInsightIllustration } from './ScholarMotifs';

interface FaqEmergencyBookProps {
  onNavigate: (path: RoutePath, hash?: string) => void;
}

export function FaqEmergencyBook({ onNavigate }: FaqEmergencyBookProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaq((cur) => (cur === idx ? null : idx));
    const win = window as Window & { ScrollTrigger?: { refresh: () => void } };
    if (win.ScrollTrigger) {
      setTimeout(() => win.ScrollTrigger?.refresh(), 650);
    }
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const parsed = parseInternalHref(href);
    if (!parsed) return;
    e.preventDefault();
    onNavigate(parsed.path, parsed.hash);
  };

  return (
    <>
      <section id="faq" className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap faq__in">
          <div className="faq__head">
            <FaqInsightIllustration />
            <p className="eyebrow">Training &amp; collaboration FAQ</p>
            <h2 className="h2" data-split>
              Questions, <em>answered</em>
            </h2>
            <p className="lead" data-reveal>
              Quick answers for engineering colleges, student chapters, and corporate
              partners planning a technical session.
            </p>
            <div className="faq__row" data-reveal>
              <a
                className="ask"
                href="#contact"
                onClick={(e) => handleLinkClick(e, '#contact')}
              >
                <span
                  className="cdg-monogram__circle"
                  style={{ width: 52, height: 52, fontSize: 16 }}
                  aria-hidden="true"
                >
                  CDG
                </span>
                <span>
                  <b>Need a custom session?</b>
                  <span>{CDG_CONTACT.email}</span>
                </span>
              </a>
            </div>
          </div>

          <div className="faq__list" data-acc data-reveal="stagger">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`qa${isOpen ? ' is-open' : ''}`}>
                  <button
                    className="qa__btn"
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(idx)}
                  >
                    <span>{item.q}</span>
                    <span className="qa__ic" aria-hidden="true">
                      <svg>
                        <use href="#i-plus" />
                      </svg>
                    </span>
                  </button>
                  <div className="qa__panel">
                    <div>
                      <p className="qa__a">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="band" data-relief aria-hidden="true">
          <svg viewBox="0 0 1440 230"></svg>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap sos__in" data-reveal>
          <div className="sos__main">
            <h2 className="sos__title">
              Fast-response campus support for student chapters &amp; faculty leads.
            </h2>
            <div className="sos__side">
              <div className="cdg-contact-hubs">
                <span>Visakhapatnam</span>
                <span>Hyderabad</span>
                <span>Bengaluru</span>
              </div>
            </div>
            <a
              className="btn"
              href="/planner"
              onClick={(e) => handleLinkClick(e, '/planner')}
            >
              Plan a campus session
              <span className="btn__ic">
                <svg aria-hidden="true">
                  <use href="#i-arrow" />
                </svg>
              </span>
            </a>
          </div>
          <ul className="sos__list">
            {FAST_RESPONSE_ITEMS.map(([title, sub]) => (
              <li key={title}>
                <span className="sos__ic">
                  <svg aria-hidden="true">
                    <use href="#i-check" />
                  </svg>
                </span>
                <span>
                  <b>{title}</b>
                  <small>{sub}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="plan" className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cdg-g3-banner" data-reveal>
            <div className="cdg-g3-banner__main">
              <p className="eyebrow">Campus session planner · Gate G3</p>
              <h2 className="h2" style={{ marginTop: 10 }}>
                Plan in <em>Month</em>, Schedule, or 3D
              </h2>
              <p className="lead" style={{ marginTop: 14 }}>
                Browse open dates on an architectural calendar board, view multi-day workshops
                and hackathons chronologically, upload a syllabus PDF/DOCX/XLSX/PPTX to
                pre-fill a session, or explore the interactive 3D Campus Studio.
              </p>
              <div className="cdg-g3-banner__actions">
                <a
                  className="btn"
                  href="/planner"
                  onClick={(e) => handleLinkClick(e, '/planner')}
                >
                  Open Session Planner
                  <span className="btn__ic">
                    <svg aria-hidden="true">
                      <use href="#i-arrow" />
                    </svg>
                  </span>
                </a>
                <a
                  className="btn btn--ghost"
                  href="/planner#3d"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/planner', '3d');
                  }}
                >
                  Launch 3D Studio
                  <span className="btn__ic">
                    <svg aria-hidden="true">
                      <use href="#i-arrow" />
                    </svg>
                  </span>
                </a>
              </div>
            </div>

            <div className="cdg-g3-preview" aria-hidden="true">
              <div className="cdg-g3-preview__top">
                <span>December <em>2026</em></span>
                <span className="mono">3 views · Month / Schedule / 3D</span>
              </div>
              <div className="cdg-g3-preview__scallop" />
              <div className="cdg-g3-preview__grid">
                <div className="cdg-g3-preview__cell">14<b>AI Sprint</b></div>
                <div className="cdg-g3-preview__cell is-span">15–16<b>Agentic AI Lab</b></div>
                <div className="cdg-g3-preview__cell is-talks">21–22<b>Arch Lab</b></div>
                <div className="cdg-g3-preview__cell is-today">26<small>Today</small></div>
              </div>
              <div className="cdg-g3-preview__foot">
                <span><i className="cdg-dot cdg-dot--open" /> Open</span>
                <span><i className="cdg-dot cdg-dot--talks" /> In talks</span>
                <span><i className="cdg-dot cdg-dot--confirmed" /> Confirmed</span>
              </div>
            </div>
          </div>

          <div id="contact" style={{ marginTop: 'clamp(44px, 6vw, 84px)' }} data-reveal>
            <ContactSection />
          </div>
        </div>
      </section>
    </>
  );
}
