// Iconic Ctrl+Data+Grow Graduation-Cap Scholar Bot mascot.
// Wide horizontal visor head + mortarboard cap + dangling tassel + glowing idea bulb.
// Intentionally distinct from any tooth silhouette while keeping gaze tracking (.fx-pupil),
// click-pop (.is-pop), and footer grin (.is-grin) animation hooks.
export const CDG_MASCOT_PATH =
  'M26 52H114C125 52 132 59 132 70V92C132 103 125 110 114 110H26C15 110 8 103 8 92V70C8 59 15 52 26 52Z';

export function CdgMascotSvg({ idPrefix = 'fx' }: { idPrefix?: 'fx' | 'ft' }) {
  const screenId = `${idPrefix}-visor-clip`;
  return (
    <svg className="fx-mascot__in" viewBox="0 0 140 124" overflow="visible">
      <defs>
        <clipPath id={screenId}>
          <rect x="20" y="61" width="100" height="40" rx="16" />
        </clipPath>
      </defs>

      {/* Subtle ear/headphone dials framing the horizontal robot head */}
      <g className="fx-o" aria-hidden="true">
        <rect x="1" y="70" width="10" height="22" rx="5" style={{ fill: 'var(--teal)' }} />
        <rect x="129" y="70" width="10" height="22" rx="5" style={{ fill: 'var(--teal)' }} />
      </g>

      {/* Rounded horizontal scholar-bot chassis (no bottom root/notch, no molar shape) */}
      <path className="fx-paper" d={CDG_MASCOT_PATH} />
      <path
        d="M8 90H132V92C132 103 125 110 114 110H26C15 110 8 103 8 92Z"
        style={{ fill: 'color-mix(in oklab, var(--teal) 14%, var(--paper))' }}
      />
      <path className="fx-o" d={CDG_MASCOT_PATH} />

      {/* Dark glass visor display inside head */}
      <rect x="20" y="61" width="100" height="40" rx="16" fill="#132321" />
      <g clipPath={`url(#${screenId})`} opacity="0.16">
        <path
          d="M20 71H120M20 81H120M20 91H120"
          stroke="var(--hi)"
          strokeWidth="1"
        />
        <path d="M24 64C42 62 66 62 84 64" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
      </g>
      <rect
        x="20"
        y="61"
        width="100"
        height="40"
        rx="16"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="2.4"
      />

      {/* Luminous visor eyes with live gaze tracking */}
      <g className="fx-eyes">
        <g className="fx-pupil">
          <ellipse cx="52" cy="79" rx="6.2" ry="7.2" style={{ fill: 'var(--hi)' }} />
          <circle cx="50" cy="76.2" r="2.2" fill="#fff" />
          <ellipse cx="88" cy="79" rx="6.2" ry="7.2" style={{ fill: 'var(--hi)' }} />
          <circle cx="86" cy="76.2" r="2.2" fill="#fff" />
        </g>
      </g>

      {/* Friendly LED smile & joyful footer grin */}
      <path
        className="fx-smile"
        d="M60 90q10 7 20 0"
        fill="none"
        style={{ stroke: 'var(--hi)' }}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <g className="fx-grin">
        <path
          d="M54 87q16 14 32 0Z"
          style={{ fill: 'var(--hi)' }}
        />
        <path d="M61 91q9 5 18 0" fill="var(--coral)" />
      </g>

      {/* Scholar's Mortarboard Graduation Cap perched above head */}
      <g aria-hidden="true">
        {/* Cap crown band */}
        <path
          d="M42 42H98V52H42Z"
          style={{ fill: 'var(--teal)' }}
          stroke="var(--ink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Wide mortarboard diamond slab */}
        <path
          d="M70 16L124 34L70 50L16 34Z"
          style={{ fill: 'var(--ink)' }}
          stroke="var(--ink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Subtle highlight edge on cap */}
        <path
          d="M32 34L70 21L108 34"
          fill="none"
          stroke="var(--paper)"
          strokeWidth="1.6"
          opacity="0.28"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Tassel string draping cleanly off right corner */}
        <path
          d="M70 33L110 40L116 56"
          fill="none"
          style={{ stroke: 'var(--coral)' }}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="70" cy="33" r="4.2" style={{ fill: 'var(--coral)' }} stroke="var(--ink)" strokeWidth="2" />
        {/* Tassel fringe */}
        <path
          d="M116 55L112 66H120Z"
          style={{ fill: 'var(--coral)' }}
          stroke="var(--ink)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </g>

      {/* Tiny warm idea spark above cap corner */}
      <use
        className="fx-spark fx-twinkle"
        href="#i-spark"
        x="114"
        y="4"
        width="18"
        height="18"
        style={{ color: 'var(--butter)' }}
      />
    </svg>
  );
}
