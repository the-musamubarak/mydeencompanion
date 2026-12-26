import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Check, Share2, X } from 'lucide-react';
import type { UserSettings } from '@/hooks/useLocalStorage';
import { ArchBook } from '@/components/illustrations/ArchBook';
import { computeWrap, hijriSpan, parsePeriod, periodShort, periodTitle, seenKey, shareText, type WrapStats } from '@/services/wrap';
import { shareText as shareTextNative } from '@/services/shareImage';
import { DEVELOPER_NAME } from '@/lib/appInfo';
import { cn } from '@/lib/utils';

const SLIDE_MS = 6500;
const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Counts up to `value` when the slide opens (instant with reduced motion). */
function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(reducedMotion() ? value : 0);
  useEffect(() => {
    if (reducedMotion()) return setN(value);
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1100);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{n.toLocaleString()}</>;
}

interface Slide {
  id: string;
  bg: string;
  dark?: boolean; // dark text on a light slide
  body: ReactNode;
}

function Big({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('text-[4.6rem] font-semibold leading-none tracking-tight tabular-nums', className)}>{children}</p>;
}

function buildSlides(s: WrapStats, name: string, hijri: string): Slide[] {
  const isYear = s.period.kind === 'year';
  const short = periodShort(s.period);
  const slides: Slide[] = [];

  slides.push({
    id: 'intro',
    bg: 'wrap-bg-night',
    body: (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <ArchBook className="h-44" />
        <p className="mt-8 text-[1.05rem] text-white/85">Assalamu alaikum, {name || 'friend'}</p>
        <h1 className="mt-2 text-[2.4rem] font-semibold leading-[1.05] tracking-tight">
          Your {isYear ? `${s.period.year}` : short}
          <br />
          wrap{s.inProgress ? ' so far' : ''}
        </h1>
        <p className="mt-4 text-[0.95rem] text-white/75">{hijri}</p>
      </div>
    ),
  });

  slides.push({
    id: 'days',
    bg: 'wrap-bg-violet',
    body: (
      <div className="flex h-full flex-col justify-center">
        <p className="text-[1.15rem] text-white/85">{isYear ? 'This year you opened the Quran on' : `In ${short} you opened the Quran on`}</p>
        <Big className="mt-3"><CountUp value={s.quranDays} /></Big>
        <p className="mt-2 text-[1.5rem] font-semibold">{s.quranDays === 1 ? 'day' : 'days'}</p>
        <p className="mt-1 text-white/75">out of {s.daysInPeriod}{s.inProgress ? ' so far' : ''}</p>
        {isYear ? (
          <div className="mt-8 flex h-40 gap-1.5" aria-label="Days with the Quran, month by month">
            {s.rhythm.map((n, i) => {
              const max = Math.max(1, ...s.rhythm);
              return (
                <div key={i} className="flex h-full flex-1 flex-col items-center gap-1.5">
                  <div className="flex w-full flex-1 items-end">
                    <div className="wrap-bar w-full rounded-t-md bg-[#F9B091]" style={{ height: `${Math.max(4, (n / max) * 100)}%`, animationDelay: `${i * 60}ms` }} />
                  </div>
                  <span className="text-[0.62rem] text-white/70">{'JFMAMJJASOND'[i]}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-7 gap-2" aria-label="Days with the Quran this month">
            {s.rhythm.map((n, i) => (
              <span
                key={i}
                className={cn('wrap-dot grid aspect-square place-items-center rounded-full text-[0.68rem] font-medium', n ? 'bg-[#F9B091] text-[#240F4F]' : 'bg-white/12 text-white/50')}
                style={{ animationDelay: `${i * 25}ms` }}
              >
                {i + 1}
              </span>
            ))}
          </div>
        )}
      </div>
    ),
  });

  slides.push({
    id: 'verses',
    bg: 'wrap-bg-peach',
    dark: true,
    body: (
      <div className="flex h-full flex-col justify-center">
        <p className="text-[1.15rem] text-[#240F4F]/80">You read</p>
        <Big className="mt-2 text-[#240F4F]"><CountUp value={s.versesRead} /></Big>
        <p className="mt-2 text-[1.5rem] font-semibold text-[#240F4F]">verses</p>
        <div className="my-8 h-px bg-[#240F4F]/15" />
        <p className="text-[1.15rem] text-[#240F4F]/80">and listened to</p>
        <p className="mt-2 text-[3rem] font-semibold leading-none tabular-nums text-[#5B24C2]"><CountUp value={s.versesHeard} /></p>
        <p className="mt-2 text-[1.2rem] font-semibold text-[#240F4F]">more, recited aloud</p>
        <p className="mt-8 text-[0.95rem] leading-relaxed text-[#240F4F]/75">
          About {Math.max(1, Math.round((s.versesRead + s.versesHeard) / 15)).toLocaleString()} pages of the mushaf. Every letter is a good deed.
        </p>
      </div>
    ),
  });

  if (s.topSurahs.length) {
    const [top, ...rest] = s.topSurahs;
    slides.push({
      id: 'surah',
      bg: 'wrap-bg-deep',
      body: (
        <div className="flex h-full flex-col justify-center">
          <p className="text-[1.15rem] text-white/85">Your surah of {isYear ? 'the year' : 'the month'}</p>
          <p lang="ar" dir="rtl" className="mt-6 text-center font-quran text-[4.2rem] leading-[1.5] text-white">{top.surah.arabicName}</p>
          <p className="mt-2 text-center text-[2rem] font-semibold">{top.surah.name}</p>
          <p className="text-center text-white/75">{top.surah.englishName} · {top.count.toLocaleString()} verses with it</p>
          {rest.length > 0 && (
            <ol className="mt-8 space-y-2.5" start={2}>
              {rest.map(({ surah, count }, i) => (
                <li key={surah.id} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3">
                  <span className="w-5 text-[0.95rem] font-semibold text-[#F9B091]">{i + 2}</span>
                  <span className="flex-1 font-medium">{surah.name}</span>
                  <span className="text-[0.85rem] text-white/70">{count.toLocaleString()}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      ),
    });
  }

  slides.push({
    id: 'streak',
    bg: 'wrap-bg-night',
    body: (
      <div className="flex h-full flex-col justify-center">
        <p className="text-[1.15rem] text-white/85">Your longest streak</p>
        <div className="mt-4 flex items-end gap-3">
          <Big className="text-[#F9B091]"><CountUp value={s.longestRun} /></Big>
          <p className="pb-2 text-[1.5rem] font-semibold">{s.longestRun === 1 ? 'day' : 'days'} in a row</p>
        </div>
        {s.bestDay && (
          <div className="mt-10 rounded-[1.25rem] bg-white/10 p-5">
            <p className="text-[0.85rem] text-white/70">Your fullest day</p>
            <p className="mt-1 text-[1.3rem] font-semibold">
              {s.bestDay.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
            <p className="text-white/80">{s.bestDay.verses.toLocaleString()} verses read and heard</p>
          </div>
        )}
        {s.favouriteWeekday && (
          <p className="mt-6 text-[1.05rem] leading-relaxed text-white/85">
            You came back most often on <span className="font-semibold text-white">{s.favouriteWeekday}s</span>.
          </p>
        )}
      </div>
    ),
  });

  if (s.tasbeeh + s.azkar > 0) {
    slides.push({
      id: 'dhikr',
      bg: 'wrap-bg-lavender',
      dark: true,
      body: (
        <div className="flex h-full flex-col justify-center">
          <p className="text-[1.15rem] text-[#240F4F]/80">Your tongue stayed busy with dhikr</p>
          <Big className="mt-3 text-[#5B24C2]"><CountUp value={s.tasbeeh + s.azkar} /></Big>
          <p className="mt-2 text-[1.5rem] font-semibold text-[#240F4F]">remembrances</p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="rounded-[1.1rem] bg-white/70 p-4">
              <p className="text-[1.6rem] font-semibold tabular-nums text-[#240F4F]">{s.tasbeeh.toLocaleString()}</p>
              <p className="text-[0.85rem] text-[#240F4F]/70">on the tasbeeh</p>
            </div>
            <div className="rounded-[1.1rem] bg-white/70 p-4">
              <p className="text-[1.6rem] font-semibold tabular-nums text-[#240F4F]">{s.azkar.toLocaleString()}</p>
              <p className="text-[0.85rem] text-[#240F4F]/70">morning and evening azkar</p>
            </div>
          </div>
          <p className="mt-8 text-[0.95rem] italic leading-relaxed text-[#240F4F]/75">“Verily, in the remembrance of Allah do hearts find rest.” — Ar-Raʿd 13:28</p>
        </div>
      ),
    });
  }

  return slides;
}

/** The last slide: the persona, a summary card to share, and a duʿā. */
function Summary({ s, name, onShare, shared }: { s: WrapStats; name: string; onShare: () => void; shared: 'idle' | 'shared' | 'copied' }) {
  return (
    <div className="flex h-full flex-col justify-center">
      <p className="text-[1.05rem] text-white/85">{name || 'You'}, this {s.period.kind === 'year' ? 'year' : 'month'} you were</p>
      <h2 className="mt-2 text-[2.5rem] font-semibold leading-[1.05] tracking-tight text-[#F9B091]">{s.persona.title}</h2>
      <p className="mt-3 text-[1.02rem] leading-relaxed text-white/90">{s.persona.line}</p>

      <div className="mt-7 rounded-[1.5rem] bg-white p-5 text-[#240F4F] shadow-[0_24px_40px_-20px_rgba(0,0,0,.5)]">
        <p className="text-[0.75rem] font-semibold uppercase tracking-wide text-[#672CBC]">{periodTitle(s.period)}{s.inProgress ? ' · so far' : ''}</p>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
          <div><dt className="text-[0.78rem] text-[#240F4F]/65">Days with the Quran</dt><dd className="text-[1.4rem] font-semibold tabular-nums">{s.quranDays}</dd></div>
          <div><dt className="text-[0.78rem] text-[#240F4F]/65">Longest streak</dt><dd className="text-[1.4rem] font-semibold tabular-nums">{s.longestRun}</dd></div>
          <div><dt className="text-[0.78rem] text-[#240F4F]/65">Verses read</dt><dd className="text-[1.4rem] font-semibold tabular-nums">{s.versesRead.toLocaleString()}</dd></div>
          <div><dt className="text-[0.78rem] text-[#240F4F]/65">Verses heard</dt><dd className="text-[1.4rem] font-semibold tabular-nums">{s.versesHeard.toLocaleString()}</dd></div>
        </dl>
        {s.topSurahs[0] && (
          <p className="mt-3 border-t border-[#240F4F]/10 pt-3 text-[0.9rem]">
            Surah of the {s.period.kind === 'year' ? 'year' : 'month'}: <span className="font-semibold">{s.topSurahs[0].surah.name}</span>
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onShare(); }}
        className="mt-6 inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#F9B091] text-[1.02rem] font-semibold text-[#240F4F] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50"
      >
        {shared === 'idle' ? <Share2 className="h-5 w-5" aria-hidden="true" /> : <Check className="h-5 w-5" aria-hidden="true" />}
        {shared === 'copied' ? 'Copied' : shared === 'shared' ? 'Shared' : 'Share my wrap'}
      </button>
      <p className="mt-6 text-center text-[0.85rem] leading-relaxed text-white/75">
        May Allah accept it from you, and from {DEVELOPER_NAME}, who made this app as a sadaqah jariyah. Remember them in your duʿā.
      </p>
    </div>
  );
}

export function WrapStory({ settings, onUpdateSettings }: { settings: UserSettings; onUpdateSettings: (s: UserSettings) => void }) {
  const { periodId: id = '' } = useParams();
  const navigate = useNavigate();
  const period = parsePeriod(id);
  const now = useMemo(() => new Date(), []);
  const stats = useMemo(() => (period ? computeWrap(settings, period, now) : null), [settings, period?.kind, id, now]); // eslint-disable-line react-hooks/exhaustive-deps
  const slides = useMemo(() => (stats ? buildSlides(stats, settings.name, hijriSpan(stats.period, settings.hijriAdjustment ?? 0)) : []), [stats, settings.name, settings.hijriAdjustment]);
  const total = slides.length + 1;
  // ?slide=N opens a given part (used when sharing a link to one slide, and for store screenshots)
  const [search] = useSearchParams();
  const [index, setIndex] = useState(() => Math.max(0, Math.min(total - 1, Number(search.get('slide')) || 0)));
  const [shared, setShared] = useState<'idle' | 'shared' | 'copied'>('idle');
  const auto = !reducedMotion();

  // Mark it opened, so the invitation on Today goes quiet
  useEffect(() => {
    if (!period) return;
    const key = seenKey(period, now);
    if (!(settings.seenWraps ?? []).includes(key)) onUpdateSettings({ ...settings, seenWraps: [...(settings.seenWraps ?? []), key] });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = useCallback(() => (window.history.length > 1 ? navigate(-1) : navigate('/')), [navigate]);
  const next = useCallback(() => setIndex((i) => Math.min(total - 1, i + 1)), [total]);
  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    if (!auto || index >= total - 1) return;
    const t = window.setTimeout(next, SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [index, total, auto, next]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, close]);

  if (!period || !stats) {
    return (
      <div className="grid min-h-screen place-items-center bg-background p-6 text-center">
        <p className="text-muted-foreground">This wrap could not be found.</p>
      </div>
    );
  }

  const share = async () => {
    const text = shareText(stats, settings.name);
    const result = await shareTextNative(text, `My ${periodTitle(stats.period)} wrap`);
    if (result === 'shared' || result === 'copied') setShared(result);
  };

  const onLast = index === total - 1;
  const slide = onLast ? null : slides[index];
  const bg = slide ? slide.bg : 'wrap-bg-finale';
  const dark = !!slide?.dark;

  return (
    <div
      className={cn('wrap fixed inset-0 z-[90] flex flex-col overflow-hidden', bg, dark ? 'text-[#240F4F]' : 'text-white')}
      role="dialog"
      aria-modal="true"
      aria-label={`Your ${periodTitle(stats.period)} wrap, part ${index + 1} of ${total}`}
      onClick={(e) => {
        const x = e.clientX / window.innerWidth;
        if (x < 0.3) prev();
        else if (!onLast) next();
      }}
    >
      <div className="relative z-10 px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex gap-1" aria-hidden="true">
          {Array.from({ length: total }).map((_, i) => (
            <span key={i} className={cn('h-[3px] flex-1 overflow-hidden rounded-full', dark ? 'bg-[#240F4F]/20' : 'bg-white/25')}>
              <span
                key={`${i}-${index}`}
                className={cn('block h-full rounded-full', dark ? 'bg-[#240F4F]' : 'bg-white', i === index && auto && !onLast ? 'wrap-progress' : '')}
                style={{ width: i < index || (i === index && (!auto || onLast)) ? '100%' : i === index ? undefined : '0%', animationDuration: `${SLIDE_MS}ms` }}
              />
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p className={cn('text-[0.8rem] font-medium', dark ? 'text-[#240F4F]/70' : 'text-white/75')}>My Deen Companion · {periodTitle(stats.period)}</p>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); close(); }}
            aria-label="Close wrap"
            className={cn('grid h-11 w-11 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2', dark ? 'hover:bg-[#240F4F]/10 focus-visible:ring-[#240F4F]' : 'hover:bg-white/10 focus-visible:ring-white')}
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div key={index} className="wrap-enter relative z-10 mx-auto w-full max-w-md flex-1 px-7 pb-[max(2rem,env(safe-area-inset-bottom))]">
        {slide ? slide.body : <Summary s={stats} name={settings.name} onShare={share} shared={shared} />}
      </div>

      {!onLast && (
        <p className={cn('relative z-10 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-[0.75rem]', dark ? 'text-[#240F4F]/55' : 'text-white/55')}>
          Tap to continue
        </p>
      )}
    </div>
  );
}
