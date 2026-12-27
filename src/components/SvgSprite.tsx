export function SvgSprite() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute' }}
      aria-hidden="true"
    >
      <defs>
        <path
          id="i-arrow"
          d="M5 12h14M13 6l6 6-6 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <symbol id="i-cdg" viewBox="0 0 28 28">
          <rect
            x="2.5"
            y="2.5"
            width="23"
            height="23"
            rx="7"
            fill="currentColor"
            opacity="0.16"
          />
          <path
            d="M8.5 18.5 14 7.5l5.5 11"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 14.5h6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="14" cy="7.5" r="2.2" fill="currentColor" />
          <circle cx="8.5" cy="18.5" r="2.2" fill="currentColor" />
          <circle cx="19.5" cy="18.5" r="2.2" fill="currentColor" />
        </symbol>
        <linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="50%" stopColor="#f5c542" />
          <stop offset="100%" stopColor="#b88414" />
        </linearGradient>
        <symbol id="i-star" viewBox="0 0 24 24">
          <path
            d="M12 2.4c.5 0 .9.3 1.1.8l2 4.3 4.7.6c1 .1 1.4 1.3.7 2l-3.5 3.3.9 4.7c.2 1-.9 1.7-1.7 1.2L12 17l-4.2 2.3c-.8.5-1.9-.2-1.7-1.2l.9-4.7L3.5 10c-.7-.7-.3-1.9.7-2l4.7-.6 2-4.3c.2-.5.6-.8 1.1-.8Z"
            fill="currentColor"
          />
        </symbol>
        <symbol id="i-spark" viewBox="0 0 40 40">
          <path
            d="M20 1c1.2 11.6 7.4 17.8 19 19-11.6 1.2-17.8 7.4-19 19-1.2-11.6-7.4-17.8-19-19C12.6 18.8 18.8 12.6 20 1Z"
            fill="currentColor"
          />
        </symbol>
        <symbol id="i-check" viewBox="0 0 24 24">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </symbol>
        <linearGradient id="g-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9aa3a8" />
          <stop offset="40%" stopColor="#eef2f4" />
          <stop offset="65%" stopColor="#b9c2c7" />
          <stop offset="100%" stopColor="#859096" />
        </linearGradient>
        <symbol id="i-clasp" viewBox="0 0 40 50">
          <rect x="13" y="0" width="14" height="22" rx="4" fill="url(#g-metal)" />
          <rect x="16" y="4" width="8" height="10" rx="2" fill="#6f7a80" />
          <circle cx="20" cy="24" r="5" fill="url(#g-metal)" stroke="#6f7a80" strokeWidth=".8" />
          <path
            d="M12 28h16v14a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4V28Z"
            fill="url(#g-metal)"
            stroke="#6f7a80"
            strokeWidth=".8"
          />
          <rect x="14" y="34" width="12" height="3" rx="1.5" fill="#6f7a80" opacity=".45" />
        </symbol>
        {/* Unified Ctrl+Data+Grow Educational Pillar Medallions (replace old smiley emojis) */}
        <symbol id="e-book" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="var(--paper)" stroke="currentColor" strokeWidth="4" />
          <path
            d="M22 33h22a6 6 0 0 1 6 6v31a5 5 0 0 0-5-4H22Z"
            fill="var(--mint)"
            stroke="currentColor"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <path
            d="M78 33H56a6 6 0 0 0-6 6v31a5 5 0 0 1 5-4h23Z"
            fill="var(--paper)"
            stroke="currentColor"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <path d="M30 45h12M30 54h10M58 45h12M58 54h10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
          <path d="M50 38v38l-5-4-5 4V66" fill="var(--coral)" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" />
        </symbol>
        <symbol id="e-bulb" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="var(--paper)" stroke="currentColor" strokeWidth="4" />
          <path
            d="M37 61c-6-4-8-10-8-16a21 21 0 1 1 42 0c0 6-2 12-8 16l-2.5 8h-21Z"
            fill="var(--butter)"
            stroke="currentColor"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <path d="M41 75h18M45 82h10" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M44 63V48l6-7 6 7v15" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M50 15v5M26 24l3.5 3.5M74 24l-3.5 3.5" stroke="var(--coral)" strokeWidth="3.6" strokeLinecap="round" />
        </symbol>
        <symbol id="e-node" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="var(--paper)" stroke="currentColor" strokeWidth="4" />
          {/* Dual-hemisphere synaptic brain constellation */}
          <path
            d="M49 27c-14 0-22 10-22 22s8 24 22 24V27Z"
            fill="var(--sky)"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <path
            d="M51 27c14 0 22 10 22 22s-8 24-22 24V27Z"
            fill="var(--mint)"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <path d="M36 40l13 10M35 58l14-8M64 40L51 50M65 58l-14-8" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="36" cy="40" r="4" fill="var(--coral)" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="64" cy="40" r="4" fill="var(--butter)" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="50" cy="50" r="4.8" fill="var(--paper)" stroke="currentColor" strokeWidth="2.8" />
        </symbol>
        <symbol id="e-cap" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="var(--paper)" stroke="currentColor" strokeWidth="4" />
          <path d="M31 49h38v14c-11 6-27 6-38 0Z" fill="var(--teal)" stroke="currentColor" strokeWidth="3.6" strokeLinejoin="round" />
          <path d="M50 26l32 14-32 14-32-14Z" fill="var(--ink)" stroke="currentColor" strokeWidth="3.6" strokeLinejoin="round" />
          <path d="M50 40l25 10v16" fill="none" stroke="var(--coral)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="75" cy="68" r="4.5" fill="var(--coral)" stroke="currentColor" strokeWidth="2.2" />
        </symbol>

        {/* Minimal marquee separator glyphs representing Learn · Imagine · Think · Mentor */}
        <symbol id="m-book" viewBox="0 0 24 24">
          <path d="M3 6h7a2 2 0 0 1 2 2v10a2 2 0 0 0-2-1.5H3Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M21 6h-7a2 2 0 0 0-2 2v10a2 2 0 0 1 2-1.5h7Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </symbol>
        <symbol id="m-bulb" viewBox="0 0 24 24">
          <path d="M9 17c-2.5-1.5-3.5-3.8-3.5-6.5a6.5 6.5 0 1 1 13 0c0 2.7-1 5-3.5 6.5l-1 2.5h-4Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M10 22h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="m-node" viewBox="0 0 24 24">
          <circle cx="6" cy="12" r="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="18" cy="7" r="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="18" cy="17" r="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M8.5 11L15.5 8M8.5 13L15.5 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="m-cap" viewBox="0 0 24 24">
          <path d="M12 4L22 9l-10 5L2 9Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M6 11v5c3.5 2.5 8.5 2.5 12 0v-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>

        <symbol id="i-plus" viewBox="0 0 24 24">
          <path
            d="M12 5v14M5 12h14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </symbol>
      </defs>
    </svg>
  );
}
