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
        <symbol id="e-smile" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill="var(--paper)" stroke="currentColor" strokeWidth="4" />
          <circle cx="35" cy="44" r="5" fill="currentColor" />
          <circle cx="65" cy="44" r="5" fill="currentColor" />
          <path
            d="M34 61q16 14 32 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </symbol>
        <symbol id="e-love" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill="var(--paper)" stroke="currentColor" strokeWidth="4" />
          <path
            d="M27 42l8-8 8 8M57 42l8-8 8 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M34 61q16 16 32 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </symbol>
        <symbol id="e-laugh" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill="var(--paper)" stroke="currentColor" strokeWidth="4" />
          <path
            d="M28 41q7-8 14 0M58 41q7-8 14 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M31 57h38c0 16-10 22-19 22s-19-6-19-22Z"
            fill="var(--coral)"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinejoin="round"
          />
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
