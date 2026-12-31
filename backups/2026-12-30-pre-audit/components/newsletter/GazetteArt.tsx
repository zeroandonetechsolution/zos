import type { CSSProperties } from 'react';

/* --------------------------------------------------------------------------
   Decorative engravings, seals and rule ornaments for The Zero & One Gazette.
   All artwork is inline SVG so it stays crisp in print and in the page turn.
-------------------------------------------------------------------------- */

interface ArtProps {
  className?: string;
  style?: CSSProperties;
}

export function GazetteFleuron({ className = '', style }: ArtProps) {
  return (
    <svg
      viewBox="0 0 240 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
    >
      <path d="M0 9h82M158 9h82" stroke="currentColor" strokeWidth="1" />
      <path
        d="M82 9c8 0 13-6 20-6 5 0 9 3 12 6-3 3-7 6-12 6-7 0-12-6-20-6ZM158 9c-8 0-13-6-20-6-5 0-9 3-12 6 3 3 7 6 12 6 7 0 12-6 20-6Z"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path d="M120 2.2 126.2 9 120 15.8 113.8 9z" fill="currentColor" />
      <circle cx="90" cy="9" r="1.6" fill="currentColor" />
      <circle cx="150" cy="9" r="1.6" fill="currentColor" />
      <circle cx="120" cy="9" r="1.2" fill="currentColor" style={{ opacity: 0.35 }} />
    </svg>
  );
}

export function GazetteFlourish({ className = '', style }: ArtProps) {
  return (
    <svg
      viewBox="0 0 140 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
    >
      <path d="M2 32h66" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M68 32c12 0 16-13 29-13 10 0 16 6 14 13-2 5-8 6-12 3-3-3-2-9 3-10"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M68 32c10 0 15 9 26 12 9 2 16-2 17-8"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        style={{ opacity: 0.7 }}
      />
      <path
        d="M76 26c7-9 19-18 34-18-2 12-12 22-27 24"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M84 30c7-5 13-10 18-16M86 28c3-6 6-11 10-15"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinecap="round"
        style={{ opacity: 0.65 }}
      />
      <path d="M114 32h20" stroke="currentColor" strokeWidth="1" />
      <path d="M136 28.2 140 32l-4 3.8-4-3.8z" fill="currentColor" />
      <circle cx="107" cy="46" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function GazetteStar({ className = '', style }: ArtProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
    >
      <path
        d="M10 1c.7 5.2 3.8 8.3 9 9-5.2.7-8.3 3.8-9 9-.7-5.2-3.8-8.3-9-9 5.2-.7 8.3-3.8 9-9Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function GazetteSeal({
  className = '',
  style,
  uid = 'gz-seal',
}: ArtProps & { uid?: string }) {
  const topId = `${uid}-top`;
  const bottomId = `${uid}-bottom`;
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
    >
      <defs>
        <path id={topId} d="M80 80m-57 0a57 57 0 1 1 114 0" />
        <path id={bottomId} d="M80 80m-65 0a65 65 0 1 0 130 0" />
      </defs>
      <circle cx="80" cy="80" r="77" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="80" cy="80" r="73" stroke="currentColor" strokeWidth="0.7" />
      <circle cx="80" cy="80" r="47" stroke="currentColor" strokeWidth="1.1" />
      <circle
        cx="80"
        cy="80"
        r="44"
        stroke="currentColor"
        strokeWidth="0.6"
        strokeDasharray="1.5 3.5"
      />
      <text
        fill="currentColor"
        style={{
          fontFamily: 'var(--font-gazette-type), monospace',
          fontSize: '8.4px',
          letterSpacing: '1.2px',
        }}
      >
        <textPath href={`#${topId}`} startOffset="50%" textAnchor="middle">
          ZERO &amp; ONE · BUILD FROM ZERO
        </textPath>
      </text>
      <text
        fill="currentColor"
        style={{
          fontFamily: 'var(--font-gazette-type), monospace',
          fontSize: '8px',
          letterSpacing: '1.3px',
        }}
      >
        <textPath href={`#${bottomId}`} startOffset="50%" textAnchor="middle">
          POWERED BY INNOVATION ·
        </textPath>
      </text>
      <path
        d="M80 55.5 84.4 60 80 64.5 75.6 60zM80 70.2 82.2 72.4 80 74.6 77.8 72.4z"
        fill="currentColor"
      />
      <text
        x="80"
        y="87"
        textAnchor="middle"
        fill="currentColor"
        style={{
          fontFamily: 'var(--font-gazette-display), Georgia, serif',
          fontSize: '21px',
          fontWeight: 800,
          letterSpacing: '0.02em',
        }}
      >
        Z&amp;O
      </text>
      <text
        x="80"
        y="98.5"
        textAnchor="middle"
        fill="currentColor"
        style={{
          fontFamily: 'var(--font-gazette-type), monospace',
          fontSize: '6.6px',
          letterSpacing: '1.5px',
        }}
      >
        EST. FROM ZERO
      </text>
      <path
        d="M65 103.5h30"
        stroke="currentColor"
        strokeWidth="0.8"
      />
    </svg>
  );
}

/** Engraved oil lamp, orbit lines and sunburst for the MIRACLE LAMP pages. */
export function GazetteLampArt({ className = '', style }: ArtProps) {
  const ink = '#2a2017';
  const oxblood = '#7d2a20';
  const ochre = '#b27a34';
  const lightOchre = '#d8ab63';

  const rays = Array.from({ length: 23 }, (_, i) => {
    const angle = (-172 + i * 7.5) * (Math.PI / 180);
    const long = i % 2 === 0;
    const r1 = long ? 92 : 100;
    const r2 = long ? 140 : 122;
    return {
      x1: 210 + Math.cos(angle) * r1,
      y1: 126 + Math.sin(angle) * r1,
      x2: 210 + Math.cos(angle) * r2,
      y2: 126 + Math.sin(angle) * r2,
      long,
    };
  });

  return (
    <svg
      viewBox="0 0 420 300"
      fill="none"
      role="img"
      aria-label="Engraved illustration of a burning oil lamp held within orbital rings and a sunburst"
      className={className}
      style={style}
    >
      <defs>
        <linearGradient id="gz-lamp-body" x1="150" y1="130" x2="270" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f1dfba" />
          <stop offset="0.45" stopColor="#d9b273" />
          <stop offset="1" stopColor="#b37b38" />
        </linearGradient>
        <linearGradient id="gz-lamp-flame" x1="210" y1="62" x2="210" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#e6b45c" />
          <stop offset="0.55" stopColor="#c87830" />
          <stop offset="1" stopColor={oxblood} />
        </linearGradient>
        <clipPath id="gz-lamp-body-clip">
          <path d="M210 130c38 0 72 18 72 44 0 28-34 42-72 42s-72-14-72-42c0-26 34-44 72-44Z" />
        </clipPath>
        <pattern id="gz-lamp-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={ink} strokeWidth="0.8" opacity="0.45" />
        </pattern>
      </defs>

      {/* Sunburst and halo */}
      <g stroke={ochre} strokeWidth="0.9" opacity="0.6">
        {rays.map((ray, i) => (
          <line key={i} x1={ray.x1} y1={ray.y1} x2={ray.x2} y2={ray.y2} />
        ))}
      </g>
      <circle cx="210" cy="88" r="28" stroke={oxblood} strokeWidth="1" strokeDasharray="2.5 4" opacity="0.65" />
      <circle cx="210" cy="88" r="37" stroke={ink} strokeWidth="0.55" opacity="0.28" />

      {/* Orbital paths */}
      <g stroke={ink} strokeWidth="0.9" opacity="0.55">
        <ellipse cx="210" cy="146" rx="186" ry="46" transform="rotate(-14 210 146)" strokeDasharray="1 5" />
        <ellipse cx="210" cy="146" rx="166" ry="33" transform="rotate(18 210 146)" opacity="0.65" />
      </g>
      <circle cx="49" cy="108" r="5.5" fill={oxblood} opacity="0.85" />
      <circle cx="377" cy="192" r="4" fill={ochre} />
      <circle cx="328" cy="84" r="3" fill={ink} opacity="0.65" />
      <circle cx="98" cy="206" r="2.6" fill={ink} opacity="0.55" />

      {/* Stars */}
      <g fill={ochre}>
        <path d="M68 54c.8 6 3.8 9 9.8 9.8-6 .8-9 3.8-9.8 9.8-.8-6-3.8-9-9.8-9.8 6-.8 9-3.8 9.8-9.8Z" />
        <path d="M352 44c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5Z" />
        <path d="M346 228c.5 3.6 2.3 5.4 5.9 5.9-3.6.5-5.4 2.3-5.9 5.9-.5-3.6-2.3-5.4-5.9-5.9 3.6-.5 5.4-2.3 5.9-5.9Z" />
      </g>
      <g fill={ink} opacity="0.6">
        <circle cx="302" cy="28" r="1.3" />
        <circle cx="126" cy="38" r="1.5" />
        <circle cx="384" cy="132" r="1.4" />
        <circle cx="36" cy="152" r="1.2" />
        <circle cx="156" cy="248" r="1.3" />
      </g>

      {/* Flame */}
      <path
        d="M210 57c11 17 20 29 17 41-2 9-9 14-17 14s-15-5-17-14c-3-12 6-24 17-41Z"
        fill="url(#gz-lamp-flame)"
        stroke={oxblood}
        strokeWidth="1.4"
      />
      <path
        d="M210 76c5 9 8 15 6 21-1 4-4 6-6 6s-5-2-6-6c-2-6 1-12 6-21Z"
        fill="#f6e1b4"
        opacity="0.9"
      />
      <path d="M204 110h12v6h-12z" fill={ink} />
      <path d="M198 116h24l6 8h-36z" fill={lightOchre} stroke={ink} strokeWidth="1.5" />
      <path d="M190 124h40l8 7h-56z" fill="url(#gz-lamp-body)" stroke={ink} strokeWidth="1.6" />
      <circle cx="210" cy="105" r="3.8" fill={lightOchre} stroke={ink} strokeWidth="1.4" />

      {/* Handles */}
      <path
        d="M279 158c24-8 35 6 30 21-4 13-18 18-31 13"
        stroke={ink}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M279 158c24-8 35 6 30 21-4 13-18 18-31 13"
        stroke={ochre}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M141 158c-24-8-35 6-30 21 4 13 18 18 31 13"
        stroke={ink}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M141 158c-24-8-35 6-30 21 4 13 18 18 31 13"
        stroke={ochre}
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Reservoir */}
      <path
        d="M210 130c38 0 72 18 72 44 0 28-34 42-72 42s-72-14-72-42c0-26 34-44 72-44Z"
        fill="url(#gz-lamp-body)"
        stroke={ink}
        strokeWidth="2.2"
      />
      <g clipPath="url(#gz-lamp-body-clip)">
        <rect x="136" y="128" width="150" height="92" fill="url(#gz-lamp-hatch)" />
        <path
          d="M138 176c44 22 100 22 144 0"
          stroke={ink}
          strokeWidth="1.1"
          opacity="0.5"
        />
        <path
          d="M142 190c42 20 96 20 138 0"
          stroke={ink}
          strokeWidth="0.9"
          opacity="0.4"
        />
        <path
          d="M154 206c36 16 76 16 112 0"
          stroke={ink}
          strokeWidth="0.8"
          opacity="0.35"
        />
        <path
          d="M252 140c18 10 31 24 31 42 0 14-8 24-20 31"
          stroke="#f6e7c8"
          strokeWidth="4"
          opacity="0.45"
        />
      </g>
      <path
        d="M152 146c16-11 36-16 58-16s42 5 58 16"
        stroke={ink}
        strokeWidth="1"
        opacity="0.5"
      />
      <ellipse cx="210" cy="174" rx="27" ry="25" fill="#f0dfbd" stroke={ink} strokeWidth="1.4" />
      <ellipse
        cx="210"
        cy="174"
        rx="21"
        ry="19"
        stroke={oxblood}
        strokeWidth="0.8"
        strokeDasharray="1.5 2.5"
      />
      <text
        x="210"
        y="180"
        textAnchor="middle"
        fill={oxblood}
        style={{
          fontFamily: 'var(--font-gazette-display), Georgia, serif',
          fontSize: '17px',
          fontWeight: 800,
          letterSpacing: '0.02em',
        }}
      >
        Z&amp;O
      </text>

      {/* Pedestal and foot */}
      <path d="M198 214h24l4 20h-32z" fill={lightOchre} stroke={ink} strokeWidth="1.6" />
      <path d="M194 222h32" stroke={ink} strokeWidth="1" opacity="0.6" />
      <rect x="174" y="234" width="72" height="9" rx="2" fill={lightOchre} stroke={ink} strokeWidth="1.8" />
      <path d="M160 248c0-3.5 3-5.5 7-5.5h86c4 0 7 2 7 5.5v4c0 3-3 5-7 5h-86c-4 0-7-2-7-5v-4Z" fill="url(#gz-lamp-body)" stroke={ink} strokeWidth="2" />
      <path d="M166 252.5h88" stroke={ink} strokeWidth="1" opacity="0.55" />
      <path d="M150 262h120" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M164 267h92" stroke={ink} strokeWidth="0.8" strokeLinecap="round" opacity="0.4" />

      {/* Sparkles near the flame */}
      <g fill={ochre}>
        <path d="M252 72c.5 3.6 2.3 5.4 5.9 5.9-3.6.5-5.4 2.3-5.9 5.9-.5-3.6-2.3-5.4-5.9-5.9 3.6-.5 5.4-2.3 5.9-5.9Z" />
        <path d="M160 88c.4 2.8 1.8 4.2 4.6 4.6-2.8.4-4.2 1.8-4.6 4.6-.4-2.8-1.8-4.2-4.6-4.6 2.8-.4 4.2-1.8 4.6-4.6Z" />
      </g>
    </svg>
  );
}

/** Half-sunburst watermark for typographic panels. */
export function GazetteSunburst({ className = '', style }: ArtProps) {
  const cx = 300;
  const cy = 190;
  const rays = Array.from({ length: 33 }, (_, i) => {
    const angle = (-172 + i * 5.375) * (Math.PI / 180);
    const inner = 56;
    const outer = i % 2 === 0 ? 186 : 142;
    return {
      x1: cx + Math.cos(angle) * inner,
      y1: cy + Math.sin(angle) * inner,
      x2: cx + Math.cos(angle) * outer,
      y2: cy + Math.sin(angle) * outer,
    };
  });

  return (
    <svg
      viewBox="0 0 600 200"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
    >
      <g stroke="currentColor" strokeWidth="0.8" opacity="0.55">
        {rays.map((ray, i) => (
          <line key={i} x1={ray.x1} y1={ray.y1} x2={ray.x2} y2={ray.y2} />
        ))}
      </g>
      <path d="M118 190a182 182 0 0 1 364 0" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <path
        d="M150 190a150 150 0 0 1 300 0"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeDasharray="2 6"
        opacity="0.6"
      />
      <path d="M300 118l8 12-8 12-8-12z" fill="currentColor" opacity="0.7" />
    </svg>
  );
}
