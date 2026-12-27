import { CdgMascotSvg } from './CdgMascot';
import { parseInternalHref, type RoutePath } from '../utils/cdg';

interface FooterProps {
  onNavigate: (path: RoutePath, hash?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const parsed = parseInternalHref(href);
    if (!parsed) return;
    e.preventDefault();
    onNavigate(parsed.path, parsed.hash);
  };

  return (
    <footer className="foot">
      <div className="wrap">
        <div className="fx-mascot foot__mascot" data-mascot aria-hidden="true">
          <CdgMascotSvg idPrefix="ft" />
        </div>
        <h2 className="foot__big">
          Ready when your <em>campus</em> is.
        </h2>
        <div className="foot__row">
          <a
            className="spin"
            href="/planner"
            aria-label="Plan a campus session"
            onClick={(e) => handleLinkClick(e, '/planner')}
          >
            <svg className="spin__ring" viewBox="0 0 136 136" aria-hidden="true">
              <path
                id="spin-path"
                d="M68 12a56 56 0 1 1 0 112a56 56 0 1 1 0-112"
                fill="none"
              />
              <text>
                <textPath href="#spin-path" textLength={345} lengthAdjust="spacing">
                  Learn · Build · Grow · Learn · Build · Grow ·
                </textPath>
              </text>
            </svg>
            <span className="spin__core">
              <svg aria-hidden="true">
                <use href="#i-cdg" />
              </svg>
            </span>
          </a>
          <nav className="foot__cols" aria-label="Footer">
            <div>
              <h3>Programs</h3>
              <ul>
                <li>
                  <a href="#domains" onClick={(e) => handleLinkClick(e, '#domains')}>
                    Domains
                  </a>
                </li>
                <li>
                  <a
                    href="#engagement"
                    onClick={(e) => handleLinkClick(e, '#engagement')}
                  >
                    Engagement
                  </a>
                </li>
                <li>
                  <a href="#process" onClick={(e) => handleLinkClick(e, '#process')}>
                    How we teach
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3>Hubs &amp; pages</h3>
              <ul>
                <li>
                  <a href="/planner" onClick={(e) => handleLinkClick(e, '/planner')}>
                    Session Planner
                  </a>
                </li>
                <li>
                  <a href="/books" onClick={(e) => handleLinkClick(e, '/books')}>
                    Book Hub
                  </a>
                </li>
                <li>
                  <a href="/resources" onClick={(e) => handleLinkClick(e, '/resources')}>
                    Resources
                  </a>
                </li>
                <li>
                  <a
                    href="/campus-highlights"
                    onClick={(e) => handleLinkClick(e, '/campus-highlights')}
                  >
                    Campus Highlights
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3>Connect</h3>
              <ul>
                <li>
                  <a href="#partners" onClick={(e) => handleLinkClick(e, '#partners')}>
                    Partners
                  </a>
                </li>
                <li>
                  <a href="#faq" onClick={(e) => handleLinkClick(e, '#faq')}>
                    FAQ
                  </a>
                </li>
                <li>
                  <a href="#contact" onClick={(e) => handleLinkClick(e, '#contact')}>
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="foot__base">
          <span>© 2026 Ctrl+Data+Grow · Visakhapatnam · Hyderabad · Bengaluru</span>
          <p>
            <a href="#top" onClick={(e) => handleLinkClick(e, '#top')}>
              Back to top
            </a>
            <a href="/planner" onClick={(e) => handleLinkClick(e, '/planner')}>
              Plan a session
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
