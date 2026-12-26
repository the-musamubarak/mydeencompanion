import { cn } from '@/lib/utils';

/** Eight-pointed star medallion used for surah numbers. */
export function StarBadge({ n, className, size = 44 }: { n: number | string; className?: string; size?: number }) {
  return (
    <span className={cn('relative inline-flex shrink-0 items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="sb-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBC6AE" /><stop offset="1" stopColor="#F2936C" /></linearGradient>
        </defs>
        <g fill="hsl(var(--mint))" stroke="url(#sb-gold)" strokeWidth="1.6" strokeLinejoin="round">
          <rect x="9" y="9" width="30" height="30" rx="3" />
          <rect x="9" y="9" width="30" height="30" rx="3" transform="rotate(45 24 24)" />
        </g>
      </svg>
      <span className="relative text-[13px] font-bold tabular-nums text-primary">{n}</span>
    </span>
  );
}
