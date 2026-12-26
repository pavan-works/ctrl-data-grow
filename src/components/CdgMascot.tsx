// Friendly Ctrl+Data+Grow geometric bot/node mascot.
// Preserves exact gaze tracking (.fx-pupil), click-pop (.is-pop), and footer grin (.is-grin) hooks.
export const CDG_MASCOT_PATH =
  'M30 22H90C102 22 108 30 108 42V80C108 94 98 104 82 104H68L60 116L52 104H38C22 104 12 94 12 80V42C12 30 18 22 30 22Z';

export function CdgMascotSvg({ idPrefix = 'fx' }: { idPrefix?: 'fx' | 'ft' }) {
  const shapeId = `${idPrefix}-cdg-shape`;
  const halfId = `${idPrefix}-cdg-half`;
  return (
    <svg className="fx-tooth__in" viewBox="0 0 120 128" overflow="visible">
      <defs>
        <clipPath id={shapeId}>
          <path d={CDG_MASCOT_PATH} />
        </clipPath>
        <clipPath id={halfId}>
          <rect x="60" y="0" width="70" height="128" />
        </clipPath>
      </defs>

      {/* Antenna node above the mascot shell */}
      <g className="fx-o" aria-hidden="true">
        <path
          d="M60 22V10"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle
          cx="60"
          cy="8"
          r="5"
          fill="var(--coral)"
          stroke="var(--ink)"
          strokeWidth="2.5"
        />
      </g>

      <g clipPath={`url(#${shapeId})`}>
        <path className="fx-paper" d={CDG_MASCOT_PATH} />
        <path
          d="M60 18H116V118H60Z"
          style={{ fill: 'color-mix(in oklab, var(--hi) 38%, var(--paper))' }}
        />
        <g clipPath={`url(#${halfId})`} opacity="0.28">
          <path
            d="M60 32 114 32M60 44 114 44M60 56 114 56M60 68 114 68M60 80 114 80M60 92 114 92"
            fill="none"
            stroke="var(--accent-ink)"
            strokeWidth="1.6"
          />
          <path
            d="M72 22V112M86 22V112M100 22V112"
            fill="none"
            stroke="var(--accent-ink)"
            strokeWidth="1.6"
          />
        </g>
        <path
          d="M22 40c1-6 6-10 13-11"
          fill="none"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
          opacity=".8"
        />
        {/* Tiny side node accents */}
        <rect x="12" y="54" width="6" height="16" rx="3" fill="var(--teal)" opacity="0.25" />
        <rect x="102" y="54" width="6" height="16" rx="3" fill="var(--teal)" opacity="0.35" />
      </g>

      {/* Main outline */}
      <path className="fx-o" d={CDG_MASCOT_PATH} />

      {/* Cheeks */}
      <circle cx="33" cy="70" r="6" fill="var(--coral)" opacity=".45" />
      <circle cx="87" cy="70" r="6" fill="var(--coral)" opacity=".45" />

      {/* Eyes with gaze tracking */}
      <g className="fx-eyes">
        <g className="fx-pupil">
          <ellipse cx="45" cy="56" rx="5.2" ry="6.4" fill="#132321" />
          <circle cx="43.5" cy="53.6" r="2" fill="#fff" />
          <ellipse cx="75" cy="56" rx="5.2" ry="6.4" fill="#132321" />
          <circle cx="73.5" cy="53.6" r="2" fill="#fff" />
        </g>
      </g>

      {/* Friendly smile & footer grin */}
      <path
        className="fx-smile"
        d="M49 74q11 10 22 0"
        fill="none"
        stroke="#132321"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <g className="fx-grin">
        <path
          d="M44 72q16 20 32 0Z"
          fill="#132321"
          stroke="#132321"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M51 77q9 7 18 0" fill="var(--coral)" />
      </g>

      {/* Corner sparkle */}
      <use
        className="fx-spark"
        href="#i-spark"
        x="104"
        y="-4"
        width="20"
        height="20"
        style={{ color: 'var(--butter)' }}
      />
    </svg>
  );
}
