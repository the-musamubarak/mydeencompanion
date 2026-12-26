import { useEffect, useState } from 'react';
import { APP_VERSION, BISMILLAH } from '@/lib/appInfo';
import { ArchBook } from '@/components/illustrations/ArchBook';

/** How long the splash holds before it fades, and the fade itself (ms). */
const HOLD = 1900;
const HOLD_REDUCED = 900;
const FADE = 450;

// Fixed star positions (percent of the screen) so the sky is the same every launch.
const STARS: [number, number, number][] = [
  [12, 9, 1.6], [27, 17, 1], [44, 6, 1.3], [63, 13, 1], [81, 7, 1.8], [90, 22, 1.1], [7, 30, 1.1], [20, 41, 0.9],
  [86, 38, 1.3], [74, 27, 0.9], [35, 28, 0.8], [57, 33, 0.8], [10, 62, 0.9], [92, 58, 1], [16, 80, 1.2], [84, 77, 0.9],
];

/**
 * The opening moment: a night-violet sky, a mihrab arch that draws itself, an open mushaf rising inside it,
 * then the name. It sits over the app (which loads underneath), fades away on its own, and a tap skips it.
 * Shown once per launch; the native Android splash uses the same violet so the hand-over is seamless.
 */
export function SplashScreen() {
  const [phase, setPhase] = useState<'show' | 'fade' | 'gone'>(() =>
    typeof sessionStorage !== 'undefined' && sessionStorage.getItem('splashShown') ? 'gone' : 'show'
  );

  useEffect(() => {
    if (phase !== 'show') return;
    sessionStorage.setItem('splashShown', '1');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => setPhase('fade'), reduced ? HOLD_REDUCED : HOLD);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'fade') return;
    const t = window.setTimeout(() => setPhase('gone'), FADE);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === 'gone') return null;

  return (
    <div
      className={`splash fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden text-white ${phase === 'fade' ? 'splash-out' : ''}`}
      onClick={() => setPhase('fade')}
      role="presentation"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {STARS.map(([x, y, r], i) => (
          <span
            key={i}
            className="splash-star absolute rounded-full bg-white"
            style={{ left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2, animationDelay: `${(i % 5) * 0.35}s` }}
          />
        ))}
        <div className="splash-dawn absolute inset-x-0 bottom-0 h-[38%]" />
      </div>

      <ArchBook animated className="h-[15.5rem]" />

      <div className="splash-words relative mt-7 text-center">
        <p className="font-quran text-[1.45rem] leading-[1.7] text-white/90" lang="ar">{BISMILLAH}</p>
        <h1 className="mt-1 font-sans text-[1.9rem] font-semibold tracking-tight">My Deen Companion</h1>
        <p className="mt-1.5 text-[0.95rem] text-white/80">Quran, prayer and remembrance, every day</p>
        <p className="mt-3 text-[0.8rem] text-white/70">Version {APP_VERSION}</p>
      </div>

      <div className="absolute bottom-[max(2.5rem,env(safe-area-inset-bottom))] h-1 w-24 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
        <div className="splash-progress h-full rounded-full bg-[#F9B091]" />
      </div>
    </div>
  );
}
