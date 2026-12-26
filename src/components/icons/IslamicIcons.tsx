import type { SVGProps } from 'react';

/**
 * Icon family for the app's own concepts (Quran, Hadith, prayer, Qibla, morning and evening azkar, tasbeeh, calendar).
 * One 24px grid, one stroke weight, outline in the current colour with a soft gold accent, so they sit together.
 */
/** `weight` matches the Phosphor icons beside these (AppIcons): "fill" draws a heavier line for an active tab. */
type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & { weight?: string };

const GOLD = 'hsl(var(--gold))';
const GOLD_SOFT = 'hsl(var(--gold) / 0.3)';

function Icon({ children, weight, ...props }: IconProps & { children: React.ReactNode }) {
  if (weight === 'fill' || weight === 'bold') props = { ...props, strokeWidth: 2.1 };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

const star = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r}l${r * 0.28} ${r * 0.72} ${r * 0.72} ${r * 0.28}-${r * 0.72} ${r * 0.28}-${r * 0.28} ${r * 0.72}-${r * 0.28}-${r * 0.72}-${r * 0.72}-${r * 0.28} ${r * 0.72}-${r * 0.28}Z`;

/** Open Quran on a stand. */
export function QuranIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 7.4C10.2 6 7.6 5.5 4.5 5.8v11.4c3.1-.3 5.7.2 7.5 1.5 1.8-1.3 4.4-1.8 7.5-1.5V5.8c-3.1-.3-5.7.2-7.5 1.6Z" />
      <path d="M12 7.4v11.3" />
      <path d="m8.4 20.4 3.6-1.7 3.6 1.7" />
      <path d="M15.8 9.1l.55 1.35 1.35.55-1.35.55-.55 1.35-.55-1.35-1.35-.55 1.35-.55Z" fill={GOLD} stroke={GOLD} strokeWidth={0.5} />
    </Icon>
  );
}

/** A scroll with rolled ends: narration. */
export function HadithIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x={4.8} y={3.4} width={14.4} height={4} rx={2} fill={GOLD_SOFT} />
      <rect x={4.8} y={16.6} width={14.4} height={4} rx={2} fill={GOLD_SOFT} />
      <path d="M7.4 7.4v9.2M16.6 7.4v9.2" />
      <path d="M10 10.4h4M10 13.6h4" />
    </Icon>
  );
}

/** Mosque with dome, minarets and a finial: prayer times. */
export function PrayerIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6.6 12.6a5.4 5.4 0 0 1 10.8 0Z" fill={GOLD_SOFT} />
      <path d="M12 7.2V4.6" />
      <circle cx={12} cy={3.7} r={0.9} fill={GOLD} stroke={GOLD} strokeWidth={0.6} />
      <path d="M6.6 12.6v6.9h10.8v-6.9" />
      <path d="M10.2 19.5v-2.7a1.8 1.8 0 0 1 3.6 0v2.7" />
      <path d="M3.7 19.5V10l1.1-1.7L5.9 10v9.5" />
      <path d="M18.1 19.5V10l1.1-1.7 1.1 1.7v9.5" />
      <path d="M2.5 19.5h19" />
    </Icon>
  );
}

/** Compass with the Kaaba marked at the top: Qibla direction. */
export function QiblaIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx={12} cy={12} r={9} />
      <path d="m15.4 8.6-1.9 4.9-4.9 1.9 1.9-4.9Z" fill={GOLD_SOFT} />
      <path d="M12 18.9V21M3 12h2.1M18.9 12H21" />
      <rect x={10.55} y={3.2} width={2.9} height={2.9} rx={0.5} fill={GOLD} stroke={GOLD} strokeWidth={0.6} />
    </Icon>
  );
}

/** Sun rising over the horizon: morning azkar. */
export function SunriseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 17.5a5 5 0 0 1 10 0Z" fill={GOLD_SOFT} />
      <path d="M2.5 17.5h19M7 20.5h10" />
      <path d="M12 7.6V5M5.9 10.3 4.2 8.6M18.1 10.3l1.7-1.7M3.4 14H2M22 14h-1.4" />
    </Icon>
  );
}

/** Sun setting: evening greeting. */
export function SunsetIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 17.5a5 5 0 0 1 10 0Z" fill={GOLD_SOFT} />
      <path d="M2.5 17.5h19M7 20.5h10" />
      <path d="m9 5.5 3 3 3-3M5.9 10.3 4.2 8.6M18.1 10.3l1.7-1.7" />
    </Icon>
  );
}

/** Full sun: afternoon greeting. */
export function SunIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx={12} cy={12} r={3.9} fill={GOLD_SOFT} />
      <path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M18.2 5.8l-1.5 1.5M7.3 16.7l-1.5 1.5" />
    </Icon>
  );
}

/** Crescent with two small stars: evening azkar and night. */
export function CrescentIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M19.8 14.6A8.2 8.2 0 0 1 9.4 4.2a8.2 8.2 0 1 0 10.4 10.4Z" />
      <path d={star(17.4, 5.2, 2.1)} fill={GOLD} stroke={GOLD} strokeWidth={0.4} />
      <path d={star(20.4, 9.6, 1.3)} fill={GOLD} stroke={GOLD} strokeWidth={0.4} />
    </Icon>
  );
}

/** Calendar with a crescent: Islamic calendar. */
export function CalendarCrescentIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x={3.8} y={5.4} width={16.4} height={14.8} rx={3} />
      <path d="M3.8 10h16.4M8.4 3.4v3.2M15.6 3.4v3.2" />
      <path d="M13.6 17.2a3 3 0 1 1-2.9-4.5 2.3 2.3 0 0 0 2.9 4.5Z" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.3} />
    </Icon>
  );
}

/** A loop of prayer beads with a lead bead and tassel: tasbeeh. */
export function TasbeehIcon(props: IconProps) {
  const count = 8;
  const beads = Array.from({ length: count }, (_, i) => {
    const a = ((-90 + i * (360 / count)) * Math.PI) / 180 + Math.PI / count;
    return [12 + 6.2 * Math.cos(a), 9.4 + 6.2 * Math.sin(a)] as const;
  });
  return (
    <Icon {...props}>
      {beads.map(([x, y], i) => (
        <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r={1.15} />
      ))}
      <circle cx={12} cy={17.6} r={1.7} fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.3} />
      <path d="M12 19.3v2.2" />
    </Icon>
  );
}

/** The Kaaba: Qibla result. */
export function KaabaIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.5 7.5 12 4.2l7.5 3.3v11.8a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1Z" />
      <path d="M4.5 7.5 12 10.8l7.5-3.3" />
      <path d="M4.5 11.2 12 14.5l7.5-3.3v2.3L12 16.8l-7.5-3.3Z" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
      <path d="M13.8 20.3v-3.4" />
    </Icon>
  );
}

/** App mark: a golden crescent cradling an open book and a spark, on deep emerald. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} role="img" aria-label="My Deen Companion">
      <defs>
        <linearGradient id="bm-tile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#157c7d" /><stop offset="1" stopColor="#053334" /></linearGradient>
        <linearGradient id="bm-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6e3a1" /><stop offset="1" stopColor="#c9972c" /></linearGradient>
      </defs>
      <rect width="96" height="96" rx="26" fill="url(#bm-tile)" />
      <path d="M58 20a30 30 0 1 0 8 52 25 25 0 1 1-8-52Z" fill="url(#bm-gold)" />
      <path d="M26 58c8-3 15-2 22 3 7-5 14-6 22-3v14c-8-3-15-2-22 3-7-5-14-6-22-3Z" fill="#fffdf5" />
      <path d="M48 61v14" stroke="#c9b98a" strokeWidth="1.6" />
      <path d="M62 30l1.8 4.6 4.6 1.8-4.6 1.8L62 42.8l-1.8-4.6-4.6-1.8 4.6-1.8Z" fill="#f6e3a1" />
    </svg>
  );
}
