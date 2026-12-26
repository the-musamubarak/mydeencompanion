import { effectiveStreak } from '@/services/activity';
import { Link } from 'react-router-dom';
import { StreakIcon as Flame, GoalIcon as Target, DhikrIcon as Fingerprint, BookIcon as BookOpen } from '@/components/icons/AppIcons';
import { localDateKey } from '@/services/notifications';
import type { UserSettings } from '@/hooks/useLocalStorage';

/** "Daily progress" card: a goal ring for today's verses plus dhikr and streak tiles. */
export function GoalRing({ settings }: { settings: UserSettings }) {
  const goal = settings.dailyVerseGoal ?? 10;
  const done = settings.dailyReadingProgress?.[localDateKey(new Date())]?.verses ?? 0;
  const pct = Math.min(done / goal, 1);
  const R = 30;
  const C = 2 * Math.PI * R;
  const met = done >= goal;
  const dhikr = Object.values(settings.tasbeehCounts ?? {}).reduce((a, b) => a + (Number(b) || 0), 0);

  const tiles = [
    { icon: BookOpen, value: done, label: 'Verses' },
    { icon: Fingerprint, value: dhikr, label: 'Dhikr' },
    { icon: Flame, value: effectiveStreak(settings, new Date()), label: 'Day streak' },
  ];

  return (
    <div className="card-premium p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-title">Daily Progress</h2>
        <Link to="/quran" className="text-xs font-semibold text-primary">View details</Link>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative h-[76px] w-[76px] shrink-0">
          <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90">
            <defs>
              <linearGradient id="goal-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="hsl(var(--emerald-light))" /><stop offset="1" stopColor="hsl(var(--primary))" /></linearGradient>
            </defs>
            <circle cx="38" cy="38" r={R} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
            <circle cx="38" cy="38" r={R} fill="none" stroke="url(#goal-grad)" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} className="transition-[stroke-dashoffset] duration-700" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <Target className={`h-6 w-6 ${met ? 'text-gold' : 'text-primary'}`} />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-label">Today's reading goal</p>
          <p className="text-title tabular-nums">{done}<span className="font-normal text-muted-foreground"> / {goal} verses</span></p>
          <p className="text-sm text-muted-foreground">{met ? 'Goal complete, MashaAllah!' : `${goal - done} more to reach today's goal`}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {tiles.map(({ icon: Icon, value, label }) => (
          <div key={label} className="rounded-2xl bg-muted/70 py-3 text-center">
            <Icon className="mx-auto h-4 w-4 text-gold" aria-hidden="true" />
            <p className="mt-1 text-xl font-bold tabular-nums leading-none">{value}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
