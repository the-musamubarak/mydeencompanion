import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { WrapIcon as Sparkles } from '@/components/icons/AppIcons';
import { PageHeader } from '@/components/PageHeader';
import type { UserSettings } from '@/hooks/useLocalStorage';
import { availableWraps, computeWrap, periodId, periodTitle } from '@/services/wrap';

/** Every wrap the reader can open: the year (from 1 December) and each finished month with activity. */
export function WrapsPage({ settings }: { settings: UserSettings }) {
  const now = useMemo(() => new Date(), []);
  const wraps = useMemo(() => availableWraps(settings, now).map((p) => computeWrap(settings, p, now)), [settings, now]);
  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title="Your wraps" back showSettings={false} />
      <div className="px-4">
        <p className="px-1 pb-3 text-[0.9rem] leading-relaxed text-muted-foreground">
          A look back at your time with the Quran. A new wrap arrives on the 1st of every month, and your year in review opens on 1 December.
        </p>
        {wraps.length === 0 ? (
          <div className="kit-gradient rounded-[1.25rem] p-6 text-center">
            <Sparkles className="mx-auto h-8 w-8" aria-hidden="true" />
            <p className="mt-3 text-[1.05rem] font-semibold">Your first wrap is on its way</p>
            <p className="mt-1 text-[0.9rem] text-white/90">Read or listen this month, and on the 1st of next month your wrap will be ready.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {wraps.map((w) => (
              <li key={periodId(w.period)}>
                <Link
                  to={`/wrap/${periodId(w.period)}`}
                  className={
                    'flex items-center gap-4 rounded-[1.25rem] p-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ' +
                    (w.period.kind === 'year' ? 'kit-gradient shadow-[0_14px_28px_-16px_rgba(103,44,188,.7)]' : 'card-premium')
                  }
                >
                  <span className={'grid h-14 w-14 shrink-0 place-items-center rounded-[1rem] text-[0.8rem] font-semibold uppercase ' + (w.period.kind === 'year' ? 'bg-white/20' : 'bg-lapis-soft text-lapis')}>
                    {w.period.kind === 'year' ? w.period.year : periodTitle(w.period).slice(0, 3)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[1.02rem] font-semibold">{w.period.kind === 'year' ? `${w.period.year} in review${w.inProgress ? ' (so far)' : ''}` : periodTitle(w.period)}</span>
                    <span className={'block text-[0.85rem] ' + (w.period.kind === 'year' ? 'text-white/85' : 'text-muted-foreground')}>
                      {w.quranDays} days · {(w.versesRead + w.versesHeard).toLocaleString()} verses · {w.persona.title}
                    </span>
                  </span>
                  <ChevronRight className={'h-5 w-5 shrink-0 ' + (w.period.kind === 'year' ? 'text-white/80' : 'text-muted-foreground')} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
