import { Link } from 'react-router-dom';
import { Flame, Target } from 'lucide-react';
import { localDateKey } from '@/services/notifications';
import type { UserSettings } from '@/hooks/useLocalStorage';

/** Compact "today's reading goal" card with a progress ring and the current streak. */
export function GoalRing({ settings }: { settings: UserSettings }) {
  const goal = settings.dailyVerseGoal ?? 10;
  const done = settings.dailyReadingProgress?.[localDateKey(new Date())]?.verses ?? 0;
  const pct = Math.min(done / goal, 1);
  const R = 30;
  const C = 2 * Math.PI * R;
  const met = done >= goal;

  return (
    <Link to="/quran" className="gradient-border flex items-center gap-4 p-4 card-hover">
      <div className="relative w-[76px] h-[76px] shrink-0">
        <svg viewBox="0 0 76 76" className="w-full h-full -rotate-90">
          <circle cx="38" cy="38" r={R} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
          <circle
            cx="38"
            cy="38"
            r={R}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - pct)}
            className="transition-[stroke-dashoffset] duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <Target className={`w-6 h-6 ${met ? 'text-gold' : 'text-primary'}`} />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-label">Today's reading goal</p>
        <p className="text-title tabular-nums">
          {done}
          <span className="text-muted-foreground font-normal"> / {goal} verses</span>
        </p>
        <p className="text-sm text-muted-foreground">
          {met ? 'Goal complete — MashaAllah! 🎉' : `${goal - done} more to reach today's goal`}
        </p>
      </div>
      <div className="flex flex-col items-center rounded-2xl bg-gold/15 px-3 py-2">
        <Flame className="w-5 h-5 text-gold" />
        <span className="text-lg font-bold tabular-nums leading-none mt-0.5">{settings.currentStreak || 0}</span>
        <span className="text-[10px] text-muted-foreground">day streak</span>
      </div>
    </Link>
  );
}
