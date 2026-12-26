import { useId } from 'react';
import { OpenBook } from '@/components/illustrations/OpenBook';
import { cn } from '@/lib/utils';

/**
 * The brand picture: a mihrab arch with a crescent at its apex and an open mushaf on its stand, for violet
 * backgrounds. `animated` draws the arch and raises the book (the splash); otherwise it is still.
 * Size it with a height on `className`; the width follows.
 */
export function ArchBook({ className, animated = false }: { className?: string; animated?: boolean }) {
  const glow = useId();
  const a = (name: string) => (animated ? name : undefined);
  return (
    <div className={cn('relative inline-flex aspect-[200/250] flex-col items-center', className)} aria-hidden="true">
      <svg viewBox="0 0 200 250" className="h-full w-auto" fill="none">
        <defs>
          <radialGradient id={glow} cx="50%" cy="62%" r="55%">
            <stop offset="0%" stopColor="#DF98FA" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#DF98FA" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="100" cy="150" rx="95" ry="100" fill={`url(#${glow})`} className={a('splash-glow')} />
        <path className={a('splash-draw')} d="M28 244 V128 C28 86 58 52 100 24 C142 52 172 86 172 128 V244" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
        <path className={a('splash-draw splash-draw-late')} d="M44 244 V132 C44 98 68 70 100 48 C132 70 156 98 156 132 V244" stroke="#F9B091" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} opacity="0.85" />
        <path className={a('splash-draw splash-draw-late')} d="M8 245 H192" stroke="#F9B091" strokeWidth="1.4" strokeLinecap="round" pathLength={1} opacity="0.6" />
        <path className={a('splash-crescent')} d="M104 4 a9 9 0 1 0 6 15 a7 7 0 1 1 -6 -15 z" fill="#F9B091" />
      </svg>
      <OpenBook className={cn('absolute bottom-[0.2%] left-1/2 h-[45%] w-auto -translate-x-1/2', a('splash-book'))} />
    </div>
  );
}
