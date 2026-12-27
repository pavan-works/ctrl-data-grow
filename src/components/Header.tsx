import { useEffect, useRef, useState } from 'react';
import {
  THEME_NAMES,
  THEME_ORDER,
  ThemeKey,
  isValidTheme,
  type RoutePath,
} from '../utils/cdg';

function ThemeIcon({ theme }: { theme: ThemeKey }) {
  if (theme === 'mint') {
    return (
      <svg
        className="ti-mint"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 19C5 11 10 5 19 5c0 9-6 14-14 14Z" />
        <path d="M5 19 13 11" />
      </svg>
    );
  }
  if (theme === 'dark') {
    return (
      <svg
        className="ti-dark"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
      </svg>
    );
  }
  if (theme === 'ocean') {
    return (
      <svg
        className="ti-ocean"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9c1.5 0 1.5-1.5 3-1.5S7.5 9 9 9s1.5-1.5 3-1.5S13.5 9 15 9s1.5-1.5 3-1.5S19.5 9 21 9" />
        <path d="M3 13.5c1.5 0 1.5-1.5 3-1.5s1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5" />
        <path d="M3 18c1.5 0 1.5-1.5 3-1.5S7.5 18 9 18s1.5-1.5 3-1.5S13.5 18 15 18s1.5-1.5 3-1.5S19.5 18 21 18" />
      </svg>
    );
  }
  if (theme === 'blossom') {
    return (
      <svg
        className="ti-blossom"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="12" cy="7" rx="2.6" ry="3.8" transform="rotate(0 12 12)" />
        <ellipse cx="12" cy="7" rx="2.6" ry="3.8" transform="rotate(72 12 12)" />
        <ellipse cx="12" cy="7" rx="2.6" ry="3.8" transform="rotate(144 12 12)" />
        <ellipse cx="12" cy="7" rx="2.6" ry="3.8" transform="rotate(216 12 12)" />
        <ellipse cx="12" cy="7" rx="2.6" ry="3.8" transform="rotate(288 12 12)" />
        <circle cx="12" cy="12" r="1.6" />
      </svg>
    );
  }
  return (
    <svg
      className="ti-sand"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  );
}

interface HeaderProps {
  onNavigate: (path: RoutePath, hash?: string) => void;
}

export function Header({ onNavigate }: HeaderProps) {
  const [theme, setTheme] = useState<ThemeKey>(() => {
    const attr =
      typeof document !== 'undefined' ? document.documentElement.dataset.theme : 'mint';
    return isValidTheme(attr) ? attr : 'mint';
  });
  const [themeOpen, setThemeOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  const pickRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const optRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuOpenRef = useRef(menuOpen);
  menuOpenRef.current = menuOpen;

  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        if (y < 120 || menuOpenRef.current) setHidden(false);
        else if (y > last + 2) setHidden(true);
        else if (y < last - 2) setHidden(false);
        last = y;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (pickRef.current && !pickRef.current.contains(e.target as Node)) {
        setThemeOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setThemeOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const toggleThemeMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !themeOpen;
    setThemeOpen(next);
    if (next) {
      requestAnimationFrame(() => {
        const idx = THEME_ORDER.indexOf(theme);
        optRefs.current[idx >= 0 ? idx : 0]?.focus({ preventScroll: true });
      });
    }
  };

  const applyTheme = (next: ThemeKey) => {
    setTheme(next);
    try {
      localStorage.setItem('cdg-theme', next);
    } catch {
      // ignore storage errors
    }
    setThemeOpen(false);
    btnRef.current?.focus({ preventScroll: true });

    const root = document.documentElement;
    const commit = () => {
      root.dataset.theme = next;
    };

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (!docWithVT.startViewTransition || document.hidden) {
      commit();
      return;
    }

    const vt = docWithVT.startViewTransition(commit);
    if (!root.classList.contains('motion') || !btnRef.current) return;

    const r = btnRef.current.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const R = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    vt.ready
      .then(() => {
        root.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`],
          },
          {
            duration: 850,
            easing: 'cubic-bezier(.65,0,.2,1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {});
  };

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setThemeOpen(false);
      btnRef.current?.focus();
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const idx = optRefs.current.indexOf(document.activeElement as HTMLButtonElement);
      if (idx < 0) return;
      e.preventDefault();
      const nextIdx = (idx + (e.key === 'ArrowDown' ? 1 : 4)) % 5;
      optRefs.current[nextIdx]?.focus();
    }
  };

  const handleLink = (e: React.MouseEvent, path: RoutePath, hash = '') => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(path, hash);
  };

  return (
    <header className={`hdr${hidden ? ' is-hidden' : ''}`} data-hdr>
      <div className="wrap hdr__in">
        <a
          className="logo"
          href="/"
          style={{ whiteSpace: 'nowrap' }}
          onClick={(e) => handleLink(e, '/', 'top')}
        >
          <svg aria-hidden="true">
            <use href="#i-cdg" />
          </svg>
          Ctrl+Data+Grow
        </a>

        <nav
          className={`nav${menuOpen ? ' is-open' : ''}`}
          id="site-nav"
          aria-label="Main"
        >
          <a href="/#domains" onClick={(e) => handleLink(e, '/', 'domains')}>
            Domains
          </a>
          <a href="/#engagement" onClick={(e) => handleLink(e, '/', 'engagement')}>
            Engagement
          </a>
          <a href="/#mentors" onClick={(e) => handleLink(e, '/', 'mentors')}>
            Mentors
          </a>
          <a href="/#partners" onClick={(e) => handleLink(e, '/', 'partners')}>
            Partners
          </a>
          <a href="/#faq" onClick={(e) => handleLink(e, '/', 'faq')}>
            FAQ
          </a>
          <a
            className="nav__book"
            href="/planner"
            onClick={(e) => handleLink(e, '/planner')}
          >
            Plan a session
          </a>
        </nav>

        <div
          className={`theme${themeOpen ? ' is-open' : ''}`}
          data-theme-pick
          ref={pickRef}
          onKeyDown={onMenuKeyDown}
        >
          <button
            ref={btnRef}
            className="theme-btn"
            type="button"
            data-theme-btn
            aria-haspopup="true"
            aria-expanded={themeOpen}
            aria-controls="theme-pop"
            aria-label={`Theme: ${THEME_NAMES[theme]}. Choose theme`}
            onClick={toggleThemeMenu}
          >
            {THEME_ORDER.map((t) => (
              <ThemeIcon key={t} theme={t} />
            ))}
          </button>

          <div className="theme-pop" id="theme-pop" role="menu" aria-label="Theme">
            <p className="theme-pop__lab">Theme</p>
            {THEME_ORDER.map((t, idx) => (
              <button
                key={t}
                ref={(el) => {
                  optRefs.current[idx] = el;
                }}
                type="button"
                className="theme-opt"
                role="menuitemradio"
                aria-checked={theme === t}
                data-set={t}
                onClick={() => applyTheme(t)}
              >
                <span className="theme-opt__ic">
                  <ThemeIcon theme={t} />
                </span>
                {THEME_NAMES[t]}
                <svg className="theme-opt__ok" aria-hidden="true">
                  <use href="#i-check" />
                </svg>
              </button>
            ))}
          </div>
        </div>

        <a
          className="btn"
          href="/planner"
          onClick={(e) => handleLink(e, '/planner')}
        >
          Plan a session
          <span className="btn__ic">
            <svg aria-hidden="true">
              <use href="#i-arrow" />
            </svg>
          </span>
        </a>

        <button
          className="menu-btn"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <svg
            className="i-open"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 9h16M4 15h16" />
          </svg>
          <svg
            className="i-close"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    </header>
  );
}
