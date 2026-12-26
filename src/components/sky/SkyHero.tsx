import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserSettings } from '@/hooks/useLocalStorage';
import { useNow } from '@/hooks/useNow';
import { formatPrayerClock, formatRemaining, getNextAndCurrent, PRAYER_ARABIC_NAMES } from '@/services/prayerTimes';
import { updateWidgets } from '@/services/widgetBridge';
import { SkyArc } from './SkyArc';
import { skyArc, skyPeriod } from './sky';

/**
 * Today's hero: the sky of the current prayer period, the next prayer in large type with a live countdown, and the
 * sun's or moon's path drawn to the real prayer times. Leaves room at the bottom for a card to rise over it.
 */
export function SkyHero({ settings }: { settings: UserSettings }) {
  const now = useNow(1000);
  const loc = settings.cachedLocation;
  const minute = Math.floor(now.getTime() / 60_000);
  const adjustKey = JSON.stringify(settings.prayerAdjustments ?? {});
  const prayerSettings = useMemo(
    () => settings,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [loc?.lat, loc?.lng, settings.calculationMethod, settings.asrMadhab, settings.highLatitudeRule, adjustKey]
  );

  const second = Math.floor(now.getTime() / 1000);
  const { next } = useMemo(() => getNextAndCurrent(prayerSettings, new Date(second * 1000)), [prayerSettings, second]);
  const period = useMemo(() => skyPeriod(prayerSettings, new Date(minute * 60_000)), [prayerSettings, minute]);
  const arc = useMemo(() => skyArc(prayerSettings, new Date(minute * 60_000)), [prayerSettings, minute]);

  // Keep the home-screen widget in step with what Today shows
  const nextAt = next?.time.getTime();
  const nextName = next?.name;
  useEffect(() => {
    if (nextAt && nextName) updateWidgets({ prayerName: nextName, prayerArabic: PRAYER_ARABIC_NAMES[nextName], prayerAt: nextAt });
  }, [nextAt, nextName]);

  const night = period === 'isha' || (period === 'maghrib' && arc?.night);
  const place = loc?.name?.split(',')[0];

  return (
    <header
      className={cn('sky px-5 pb-16 pt-[max(0.75rem,env(safe-area-inset-top))]', `sky-${period}`, night && 'sky-stars')}
      data-sky={period}
    >
      <div className="flex items-center justify-between pb-4">
        <Link to="/prayer-times" className="flex min-h-11 items-center gap-1.5 text-[0.95rem] font-medium text-white/95">
          <MapPin className="h-[18px] w-[18px]" aria-hidden="true" />
          {place ?? 'Set location'}
        </Link>
        <div className="flex gap-2">
          <Link to="/explore" className="sky-btn" aria-label="Search the app">
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link to="/settings" className="sky-btn" aria-label="Settings">
            <Settings className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <p className="text-[0.95rem] text-white/85">
        Assalamu alaikum{settings.name ? `, ${settings.name}` : ''}
      </p>

      {next ? (
        <Link to="/prayer-times" className="block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
          <div className="mt-1.5 flex items-end justify-between gap-3">
            <h1 className="text-[clamp(2.75rem,16vw,4.25rem)] font-semibold leading-[0.9] tracking-[-0.035em] sm:text-[4.75rem]">{next.name}</h1>
            <span lang="ar" dir="rtl" className="shrink-0 pb-1.5 font-quran text-[1.85rem] leading-none text-white/90">
              {PRAYER_ARABIC_NAMES[next.name]}
            </span>
          </div>
          <p className="mt-3.5 text-[1.15rem]" aria-live="off">
            in <b className="font-semibold tabular-nums">{formatRemaining(next.time, now)}</b>
            <span className="text-white/80"> · {formatPrayerClock(next.time)}</span>
          </p>
        </Link>
      ) : (
        <div className="mt-2">
          <h1 className="text-[2.6rem] font-semibold leading-tight tracking-[-0.03em]">Prayer times</h1>
          <p className="mt-2 max-w-[18rem] text-white/85">Share your location once to see today's times and a live countdown.</p>
          <Link to="/prayer-times" className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 font-medium text-[#672CBC]">
            <MapPin className="h-4 w-4" aria-hidden="true" /> Set location
          </Link>
        </div>
      )}

      {arc && <SkyArc model={arc} className="mx-[-6px] mt-5 block h-auto w-[calc(100%+12px)]" />}
    </header>
  );
}
