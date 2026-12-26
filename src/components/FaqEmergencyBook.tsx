import { useState } from 'react';
import { FAQS, FAST_RESPONSE_ITEMS } from '../data/cdg';
import { parseInternalHref, type RoutePath } from '../utils/cdg';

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
            <svg className="faq-chat" viewBox="0 0 360 200" aria-hidden="true">
              <g className="chat-q">
                <path
                  d="M32 18h150a22 22 0 0 1 22 22v20a22 22 0 0 1-22 22H44l-16 12 4-13a22 22 0 0 1-12-21V40a22 22 0 0 1 22-22Z"
                  style={{ fill: 'var(--paper)', stroke: 'var(--line)' }}
                  strokeWidth="1.5"
                />
                <circle cx="52" cy="50" r="16" style={{ fill: 'var(--coral)' }} />
                <path
                  d="M47 45.5a5.3 5.3 0 1 1 7.6 4.8c-1.6.8-2.6 1.8-2.6 3.6"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle cx="52" cy="58.6" r="1.7" fill="#fff" />
                <rect
                  x="78"
                  y="40"
                  width="98"
                  height="8"
                  rx="4"
                  style={{ fill: 'var(--line)' }}
                />
                <rect
                  x="78"
                  y="54"
                  width="66"
                  height="8"
                  rx="4"
                  style={{ fill: 'var(--line)' }}
                />
              </g>
              <g className="chat-type">
                <rect
                  x="248"
                  y="104"
                  width="84"
                  height="38"
                  rx="19"
                  style={{ fill: 'var(--mint)' }}
                />
                <circle
                  className="chat-dot"
                  cx="274"
                  cy="123"
                  r="4.5"
                  style={{ fill: 'var(--accent-ink)' }}
                />
                <circle
                  className="chat-dot"
                  cx="290"
                  cy="123"
                  r="4.5"
                  style={{ fill: 'var(--accent-ink)' }}
                />
                <circle
                  className="chat-dot"
                  cx="306"
                  cy="123"
                  r="4.5"
                  style={{ fill: 'var(--accent-ink)' }}
                />
              </g>
              <g className="chat-a">
                <path
                  d="M150 98h166a22 22 0 0 1 22 22v24a22 22 0 0 1-12 19.6l4 14.4-17-12H150a22 22 0 0 1-22-22v-24a22 22 0 0 1 22-22Z"
                  style={{ fill: 'var(--teal)' }}
                />
                <circle cx="160" cy="131" r="14" style={{ fill: 'var(--hi)' }} />
                <path
                  d="m153.5 131.5 4.5 4.3 8.5-9"
                  fill="none"
                  style={{ stroke: 'var(--teal)' }}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  className="chat-line"
                  x="186"
                  y="118"
                  width="128"
                  height="8"
                  rx="4"
                  style={{ fill: 'var(--on-teal)' }}
                  opacity=".85"
                />
                <rect
                  className="chat-line"
                  x="186"
                  y="132"
                  width="104"
                  height="8"
                  rx="4"
                  style={{ fill: 'var(--on-teal)' }}
                  opacity=".55"
                />
                <rect
                  className="chat-line"
                  x="186"
                  y="146"
                  width="72"
                  height="8"
                  rx="4"
                  style={{ fill: 'var(--on-teal)' }}
                  opacity=".35"
                />
              </g>
              <text
                className="chat-qm chat-qm--1"
                x="222"
                y="40"
                style={{ fill: 'var(--coral)' }}
              >
                ?
              </text>
              <text
                className="chat-qm chat-qm--2"
                x="12"
                y="150"
                style={{ fill: 'var(--accent-ink)' }}
              >
                ?
              </text>
              <use
                className="chat-spark"
                href="#i-spark"
                x="96"
                y="150"
                width="18"
                height="18"
                style={{ color: 'var(--butter)' }}
              />
            </svg>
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
                href="#plan"
                onClick={(e) => handleLinkClick(e, '#plan')}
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
                  <span>Coordinator contact details pending</span>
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
              href="#plan"
              onClick={(e) => handleLinkClick(e, '#plan')}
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
        <div className="wrap cdg-contact-grid" data-reveal="stagger">
          <article className="cdg-gated" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}>
            <div>
              <p className="eyebrow">Session planner · Gate G3</p>
              <h2 className="h2" style={{ marginTop: 10 }}>
                Campus session <em>planner</em>
              </h2>
              <p className="lead" style={{ marginTop: 14 }}>
                Reserved for your preferred planner layout and workflow. Share your
                reference design when you are ready to build it out.
              </p>
            </div>
            <div className="cdg-gated__meta">
              <strong>Awaiting your planner specification</strong>
              <span>
                No synthetic booking dates, emails, or mock submissions are active here
                until your target planner experience is confirmed.
              </span>
            </div>
          </article>

          <article
            id="contact"
            className="cdg-gated"
            style={{ gridTemplateColumns: 'minmax(0,1fr)' }}
          >
            <div>
              <p className="eyebrow">Organization contact · Gate G4</p>
              <h2 className="h2" style={{ marginTop: 10 }}>
                Direct <em>contact</em> &amp; backend
              </h2>
              <p className="lead" style={{ marginTop: 14 }}>
                Active hubs: <strong>Visakhapatnam · Hyderabad · Bengaluru</strong>.
                Official phone, email, and submission backend will be wired once you share
                your design.
              </p>
            </div>
            <div className="cdg-gated__meta">
              <strong>Awaiting your contact &amp; persistence choice</strong>
              <span>
                No placeholder addresses, phone numbers, or database provisioning have
                been added prematurely.
              </span>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
