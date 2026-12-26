import { useId } from 'react';

/** Vector art for onboarding and hero cards. Colours come from fixed emerald/gold values so the art looks the same in every theme. */

export function QuranStandArt({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 320 260" className={className} role="img" aria-label="Open Quran on a wooden stand">
      <defs>
        <linearGradient id={`${id}-page`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fffdf5" /><stop offset="1" stopColor="#efe7cf" /></linearGradient>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a2b" /><stop offset="1" stopColor="#5a3516" /></linearGradient>
        <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#91d0d1" /><stop offset="1" stopColor="#41999b" /></linearGradient>
        <linearGradient id={`${id}-cover`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#127677" /><stop offset="1" stopColor="#063839" /></linearGradient>
      </defs>
      {/* leaves */}
      <g opacity=".9">
        <path d="M44 190c-6-38 6-70 34-92 6 36-4 70-34 92Z" fill={`url(#${id}-leaf)`} />
        <path d="M30 150c-10-24-6-48 10-68 10 24 6 48-10 68Z" fill="#a9ddde" />
        <path d="M276 190c6-38-6-70-34-92-6 36 4 70 34 92Z" fill={`url(#${id}-leaf)`} />
        <path d="M290 150c10-24 6-48-10-68-10 24-6 48 10 68Z" fill="#a9ddde" />
      </g>
      {/* stand */}
      <path d="M92 236 160 190l68 46" fill="none" stroke={`url(#${id}-wood)`} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M118 242 160 214l42 28" fill="none" stroke="#3f230d" strokeOpacity=".5" strokeWidth="6" strokeLinecap="round" />
      {/* book cover */}
      <path d="M60 106c34-8 70-2 100 20 30-22 66-28 100-20l-6 92c-32-6-64 0-94 20-30-20-62-26-94-20Z" fill={`url(#${id}-cover)`} />
      {/* pages */}
      <path d="M68 100c32-7 66-2 92 18v84c-26-16-60-22-92-16Z" fill={`url(#${id}-page)`} />
      <path d="M252 100c-32-7-66-2-92 18v84c26-16 60-22 92-16Z" fill={`url(#${id}-page)`} />
      <path d="M160 118v84" stroke="#c9b98a" strokeWidth="2" />
      <g stroke="#b59a58" strokeOpacity=".7" strokeWidth="2.4" strokeLinecap="round">
        <path d="M82 128c22-4 44-1 64 10M82 144c22-4 44-1 64 10M82 160c22-4 44-1 64 10M82 176c22-4 44-1 64 10" />
        <path d="M238 128c-22-4-44-1-64 10M238 144c-22-4-44-1-64 10M238 160c-22-4-44-1-64 10M238 176c-22-4-44-1-64 10" />
      </g>
      <path d="M156 100h8l-4 22Z" fill="#d9a93a" />
    </svg>
  );
}

export function BeadsArt({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  const count = 22;
  const beads = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    return { x: 160 + 82 * Math.cos(a), y: 118 + 82 * Math.sin(a), s: i };
  });
  return (
    <svg viewBox="0 0 320 260" className={className} role="img" aria-label="Green prayer beads">
      <defs>
        <radialGradient id={`${id}-bead`} cx=".32" cy=".28" r=".85"><stop offset="0" stopColor="#61bcbe" /><stop offset=".55" stopColor="#116a6c" /><stop offset="1" stopColor="#052e2f" /></radialGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f3dc92" /><stop offset="1" stopColor="#b98a24" /></linearGradient>
      </defs>
      <ellipse cx="160" cy="236" rx="86" ry="10" fill="#0d5758" opacity=".14" />
      {beads.map((b) => (
        <g key={b.s}>
          <circle cx={b.x} cy={b.y} r="14" fill={`url(#${id}-bead)`} />
          <circle cx={b.x - 4.5} cy={b.y - 5} r="3.6" fill="#fff" opacity=".35" />
        </g>
      ))}
      {/* imam bead + tassel */}
      <circle cx="160" cy="214" r="12" fill={`url(#${id}-gold)`} />
      <path d="M160 224v14" stroke="#b98a24" strokeWidth="3" strokeLinecap="round" />
      <path d="M150 238h20l-3 22h-14Z" fill={`url(#${id}-gold)`} />
      <path d="M154 244v14M160 244v16M166 244v14" stroke="#8a6416" strokeOpacity=".5" strokeWidth="1.4" />
    </svg>
  );
}

export function MosqueNightArt({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 320 260" className={className} role="img" aria-label="Mosque at night under a crescent moon">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#063738" /><stop offset="1" stopColor="#116668" /></linearGradient>
        <linearGradient id={`${id}-hill`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0e5758" /><stop offset="1" stopColor="#053839" /></linearGradient>
      </defs>
      {/* arch window */}
      <path d="M60 250V110C60 58 104 22 160 8c56 14 100 50 100 102v140Z" fill="#f4fafa" />
      <path d="M72 250V112C72 66 110 34 160 20c50 14 88 46 88 92v138Z" fill={`url(#${id}-sky)`} />
      {/* stars */}
      <g fill="#f3dc92">
        {[[120, 70, 2.4], [205, 62, 2], [214, 112, 1.6], [112, 118, 1.6], [176, 40, 1.8], [140, 96, 1.2]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
      </g>
      {/* crescent */}
      <path d="M170 64a28 28 0 1 0 20 46 22 22 0 1 1-20-46Z" fill="#f3dc92" />
      {/* mosque */}
      <g fill="#0c494a">
        <path d="M118 210v-34c0-18 18-30 42-30s42 12 42 30v34Z" />
        <path d="M160 128c-4-8-4-14 0-20 4 6 4 12 0 20Z" />
        <rect x="96" y="150" width="14" height="60" />
        <rect x="210" y="150" width="14" height="60" />
        <path d="M96 150l7-16 7 16ZM210 150l7-16 7 16Z" />
      </g>
      <path d="M160 108v-10" stroke="#d9a93a" strokeWidth="2" />
      <g fill="#f3dc92" opacity=".9"><rect x="150" y="176" width="8" height="14" rx="4" /><rect x="164" y="176" width="8" height="14" rx="4" /></g>
      {/* trees + ground */}
      <path d="M72 250V218c14-8 30-6 44 4 16-10 34-12 44-4 10-8 30-6 44 4 14-10 30-12 44-4v32Z" fill={`url(#${id}-hill)`} />
      <g fill="#073839">
        <path d="M84 236l10-40 10 40ZM226 236l10-44 10 44Z" />
      </g>
    </svg>
  );
}

/** Mosque skyline silhouette for the next-prayer card */
export function MosqueSilhouette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="mq-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f8a8c" /><stop offset="1" stopColor="#0c5758" /></linearGradient>
      </defs>
      <g fill="url(#mq-fill)" opacity=".95">
        <path d="M70 120V80c0-20 18-34 40-34s40 14 40 34v40Z" />
        <path d="M110 46c-6-8-6-16 0-24 6 8 6 16 0 24Z" />
        <rect x="40" y="58" width="12" height="62" /><path d="M38 58l8-18 8 18Z" />
        <rect x="168" y="58" width="12" height="62" /><path d="M166 58l8-18 8 18Z" />
        <path d="M0 120V96c8-10 22-10 30 0v24ZM190 120V96c8-10 22-10 30 0v24Z" />
      </g>
      <g fill="#f3dc92">
        <path d="M110 22v-8" stroke="#f3dc92" strokeWidth="2" />
        <path d="M46 40v-8M174 40v-8" stroke="#f3dc92" strokeWidth="2" />
        <rect x="102" y="86" width="7" height="14" rx="3.5" opacity=".85" /><rect x="113" y="86" width="7" height="14" rx="3.5" opacity=".85" />
      </g>
    </svg>
  );
}
