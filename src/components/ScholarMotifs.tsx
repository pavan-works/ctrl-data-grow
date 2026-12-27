import type { RoutePath } from '../utils/cdg';

/**
 * Cohesive Ctrl+Data+Grow visual identity motifs.
 * Grammar: crisp ink linework, warm paper grounds, restrained teal/butter/coral accents.
 * Themes: Creativity (lightbulb), Learning (book/pencil), Engineering (compass/nodes),
 *         Intelligence (synaptic brain constellation), Mentorship (mortarboard/bridge).
 */

export function MentorDomainWatermark({ id }: { id: string }) {
  if (id === 'CDG-M01') {
    // Distributed Systems: interconnected node lattice & drafting compass arcs
    return (
      <svg
        className="cdg-mentor-watermark"
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="110" cy="110" r="82" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 6" />
        <circle cx="110" cy="110" r="56" stroke="currentColor" strokeWidth="1" />
        <path
          d="M42 74L110 42L178 74L178 146L110 178L42 146Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M42 74L110 110L178 74M110 42V178M42 146L110 110L178 146"
          stroke="currentColor"
          strokeWidth="1.1"
          opacity="0.7"
        />
        {[
          [110, 42],
          [178, 74],
          [178, 146],
          [110, 178],
          [42, 146],
          [42, 74],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="currentColor" />
        ))}
      </svg>
    );
  }
  if (id === 'CDG-M02') {
    // Agentic AI: luminous thought-bulb fused with neural reasoning arcs
    return (
      <svg
        className="cdg-mentor-watermark"
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M84 148C66 135 56 116 56 96a54 54 0 1 1 108 0c0 20-10 39-28 52l-6 18H90Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M92 178h36M98 188h24" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path
          d="M78 96C86 76 102 68 110 68s24 8 32 28M76 116c12-10 26-14 34-14s22 4 34 14M110 68v80"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path d="M110 20v14M44 48l10 10M176 48l-10 10M28 96h14M178 96h14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        {[
          [110, 68],
          [82, 96],
          [138, 96],
          [110, 102],
          [90, 124],
          [130, 124],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="currentColor" />
        ))}
      </svg>
    );
  }
  if (id === 'CDG-M03') {
    // Data & BI: ascending growth bars inside an editorial calibration ring
    return (
      <svg
        className="cdg-mentor-watermark"
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="110" cy="110" r="84" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 5" />
        <path d="M44 162H176M56 54V162" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <rect x="72" y="130" width="16" height="32" rx="3" stroke="currentColor" strokeWidth="1.3" />
        <rect x="98" y="110" width="16" height="52" rx="3" stroke="currentColor" strokeWidth="1.3" />
        <rect x="124" y="88" width="16" height="74" rx="3" stroke="currentColor" strokeWidth="1.3" />
        <rect x="150" y="66" width="16" height="96" rx="3" stroke="currentColor" strokeWidth="1.3" />
        <path
          d="M68 122L106 98L132 76L160 52"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="160" cy="52" r="5" fill="currentColor" />
      </svg>
    );
  }
  // Platform Engineering: blueprint grid, compass caliper & precision gear arc
  return (
    <svg
      className="cdg-mentor-watermark"
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
    >
      <rect x="42" y="42" width="136" height="136" rx="18" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 5" />
      <path d="M42 92H178M42 128H178M92 42V178M128 42V178" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
      <circle cx="110" cy="110" r="46" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="110" cy="110" r="24" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M110 50L158 154M110 50L62 154M74 134C96 144 124 144 146 134"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="110" cy="50" r="5.5" fill="currentColor" />
    </svg>
  );
}

export function WhyPillarIcon({ index }: { index: number }) {
  if (index === 0) {
    // Practitioner-led: drafting compass guiding a warm knowledge spark
    return (
      <span className="cdg-why-icon" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="18" style={{ fill: 'var(--mint)' }} opacity="0.55" />
          <path
            d="M20 9L11 31M20 9L29 31M14.5 23.5C18 25 22 25 25.5 23.5"
            stroke="var(--ink)"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="9" r="3.4" style={{ fill: 'var(--butter)' }} stroke="var(--ink)" strokeWidth="2" />
          <path d="M29.5 8.5L31 11.5L34 13L31 14.5L29.5 17.5L28 14.5L25 13L28 11.5Z" style={{ fill: 'var(--coral)' }} />
        </svg>
      </span>
    );
  }
  if (index === 1) {
    // Interactive over passive slides: sketchboard + glowing lightbulb
    return (
      <span className="cdg-why-icon" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="18" style={{ fill: 'var(--butter)' }} opacity="0.52" />
          <rect
            x="8"
            y="10"
            width="24"
            height="17"
            rx="3.5"
            style={{ fill: 'var(--paper)' }}
            stroke="var(--ink)"
            strokeWidth="2.1"
          />
          <path
            d="M15 27L12.5 33M25 27L27.5 33"
            stroke="var(--ink)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M13 21L17.5 16.5L21 19.5L27 14"
            stroke="var(--teal)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="14" r="2.4" style={{ fill: 'var(--coral)' }} />
        </svg>
      </span>
    );
  }
  // Coordinated end to end: open book bridging two campus hubs
  return (
    <span className="cdg-why-icon" aria-hidden="true">
      <svg viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="18" style={{ fill: 'var(--sky)' }} opacity="0.55" />
        <path
          d="M7.5 23C12 13 28 13 32.5 23"
          stroke="var(--teal)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M6.5 26H33.5" stroke="var(--ink)" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="10.5" cy="26" r="3.4" style={{ fill: 'var(--paper)' }} stroke="var(--ink)" strokeWidth="2" />
        <circle cx="29.5" cy="26" r="3.4" style={{ fill: 'var(--coral)' }} stroke="var(--ink)" strokeWidth="2" />
        <circle cx="20" cy="14.5" r="3.6" style={{ fill: 'var(--butter)' }} stroke="var(--ink)" strokeWidth="2" />
      </svg>
    </span>
  );
}

export function HubBookplateArt({
  route,
  variant = 'watermark',
}: {
  route: RoutePath | string;
  variant?: 'watermark' | 'hero';
}) {
  const cls = variant === 'hero' ? 'cdg-hub-head__art' : 'cdg-hub-card__art';

  if (route === '/books') {
    // Open illuminated field-book with bookmark ribbon & ascending idea rays
    return (
      <svg className={cls} viewBox="0 0 112 96" fill="none" aria-hidden="true">
        <path
          d="M12 28H46C51 28 56 32 56 37V78C46 73 26 73 12 78Z"
          style={{ fill: variant === 'hero' ? 'var(--paper)' : 'currentColor' }}
          fillOpacity={variant === 'hero' ? 1 : 0.1}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M100 28H66C61 28 56 32 56 37V78C66 73 86 73 100 78Z"
          style={{ fill: variant === 'hero' ? 'var(--paper)' : 'currentColor' }}
          fillOpacity={variant === 'hero' ? 1 : 0.1}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M22 42H46M22 52H44M22 62H38M66 42H90M66 52H88M66 62H82" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
        <path
          d="M56 37V86L50 81L44 86V75"
          style={{ stroke: variant === 'hero' ? 'var(--coral)' : 'currentColor' }}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Rising idea bulb floating gently above open spine */}
        <circle cx="56" cy="18" r="7.5" style={{ fill: variant === 'hero' ? 'var(--butter)' : 'none' }} stroke="currentColor" strokeWidth="1.9" />
        <path d="M56 4V8M42 12L45 14M70 12L67 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (route === '/resources') {
    // Architect's fountain nib & blueprint drafting sheet with lightbulb spark
    return (
      <svg className={cls} viewBox="0 0 112 96" fill="none" aria-hidden="true">
        <rect
          x="16"
          y="16"
          width="66"
          height="68"
          rx="10"
          style={{ fill: variant === 'hero' ? 'var(--paper)' : 'currentColor' }}
          fillOpacity={variant === 'hero' ? 1 : 0.1}
          stroke="currentColor"
          strokeWidth="2"
        />
        <path d="M28 32H66M28 44H58M28 56H52M28 68H44" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
        {/* Fountain nib angled across the page */}
        <g transform="translate(68 58) rotate(-38)">
          <path
            d="M0 -24L12 4L0 26L-12 4Z"
            style={{ fill: variant === 'hero' ? 'var(--teal)' : 'currentColor' }}
            fillOpacity={variant === 'hero' ? 1 : 0.25}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M0 -24V0" stroke={variant === 'hero' ? 'var(--paper)' : 'currentColor'} strokeWidth="1.8" />
          <circle cx="0" cy="2" r="2.8" style={{ fill: variant === 'hero' ? 'var(--butter)' : 'currentColor' }} />
        </g>
        <path d="M88 18L90.5 23.5L96 26L90.5 28.5L88 34L85.5 28.5L80 26L85.5 23.5Z" style={{ fill: variant === 'hero' ? 'var(--coral)' : 'currentColor' }} />
      </svg>
    );
  }

  // /campus-highlights: Graduation mortarboard + connected 3-hub constellation (Vizag · Hyd · Blr)
  return (
    <svg className={cls} viewBox="0 0 112 96" fill="none" aria-hidden="true">
      <circle cx="56" cy="52" r="34" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 5" opacity="0.6" />
      <path d="M28 64L56 36L84 64" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
      <circle cx="28" cy="64" r="4.5" style={{ fill: variant === 'hero' ? 'var(--teal)' : 'currentColor' }} />
      <circle cx="56" cy="36" r="4.5" style={{ fill: variant === 'hero' ? 'var(--butter)' : 'currentColor' }} stroke="currentColor" strokeWidth="1.5" />
      <circle cx="84" cy="64" r="4.5" style={{ fill: variant === 'hero' ? 'var(--coral)' : 'currentColor' }} />
      {/* Scholar's mortarboard crown */}
      <path
        d="M56 12L94 26L56 38L18 26Z"
        style={{ fill: variant === 'hero' ? 'var(--ink)' : 'currentColor' }}
        fillOpacity={variant === 'hero' ? 1 : 0.22}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M84 30V48" stroke={variant === 'hero' ? 'var(--coral)' : 'currentColor'} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="84" cy="49" r="3" style={{ fill: variant === 'hero' ? 'var(--coral)' : 'currentColor' }} />
    </svg>
  );
}

export function FaqInsightIllustration() {
  // Clean horizontal Curiosity -> Neural Connection -> Illuminated Lightbulb graphic
  // Placed cleanly above the FAQ eyebrow so it never collides with display typography.
  return (
    <svg className="cdg-faq-insight" viewBox="0 0 280 76" fill="none" aria-hidden="true">
      {/* Curved dashed thought pathway */}
      <path
        d="M60 40C102 18 176 62 218 36"
        stroke="var(--teal)"
        strokeWidth="2.2"
        strokeDasharray="5 5"
        strokeLinecap="round"
      />
      {/* Left: Question / Curiosity emblem */}
      <g transform="translate(36 38)">
        <circle r="24" style={{ fill: 'var(--paper)' }} stroke="var(--ink)" strokeWidth="2.2" />
        <circle r="17" style={{ fill: 'var(--mint)' }} opacity="0.55" />
        <path
          d="M-5.5 -4.5a5.8 5.8 0 1 1 8.4 5.2c-1.8.9-2.9 2-2.9 4.1"
          stroke="var(--ink)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="0" cy="10" r="1.8" style={{ fill: 'var(--coral)' }} />
      </g>
      {/* Center: Interconnected thought-bridge nodes */}
      <circle cx="118" cy="34" r="5" style={{ fill: 'var(--paper)' }} stroke="var(--teal)" strokeWidth="2" />
      <circle cx="144" cy="42" r="4" style={{ fill: 'var(--coral)' }} />
      <circle cx="168" cy="46" r="5.5" style={{ fill: 'var(--butter)' }} stroke="var(--ink)" strokeWidth="1.8" />
      {/* Right: Radiant brain-lightbulb artwork clipped cleanly into a circular medallion */}
      <defs>
        <clipPath id="faq-brain-clip">
          <circle cx="0" cy="0" r="27" />
        </clipPath>
      </defs>
      <g transform="translate(232 38)">
        <circle r="33" style={{ fill: 'var(--butter)' }} opacity="0.28" />
        <circle r="29" fill="#ffffff" stroke="var(--ink)" strokeWidth="2.1" />
        <image
          href="/assets/aistudio/image_9cb3b229.png"
          x="-28"
          y="-28"
          width="56"
          height="57"
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#faq-brain-clip)"
        />
        <circle r="27" fill="none" stroke="var(--teal)" strokeWidth="1.2" opacity="0.32" />
      </g>
    </svg>
  );
}
