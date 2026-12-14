import { Loader2, Pause, Play } from 'lucide-react';
import type { SurahMeta } from '@/services/quranService';

interface SurahHeroProps {
  meta: SurahMeta;
  isPlaying: boolean;
  /** Audio for this surah is loaded (playing or paused), so the button resumes instead of restarting. */
  hasAudio: boolean;
  isLoading: boolean;
  onPlay: () => void;
}

export function SurahHero({ meta, isPlaying, hasAudio, isLoading, onPlay }: SurahHeroProps) {
  const label = isPlaying ? 'Pause' : hasAudio ? 'Resume' : 'Play Surah';
  const gold = { color: 'hsl(var(--hero-accent, var(--gold-light)))' };

  return (
    <section
      aria-label={`Surah ${meta.name}`}
      className="relative overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-elevated"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,hsl(var(--gold)/0.22),transparent_55%)]"
      />
      <div className="relative grid grid-cols-[1fr_auto] gap-x-4 gap-y-5">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold leading-tight">{meta.name}</h2>
          <p className="mt-1 text-lg text-primary-foreground/90">{meta.englishName}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-semibold" style={gold}>
            Surah
          </p>
          <p className="text-5xl font-bold leading-none tabular-nums" style={gold}>
            {meta.id}
          </p>
        </div>
        <div className="self-end">
          <p className="text-primary-foreground/85">{meta.revelationType}</p>
          <p className="font-semibold">
            {meta.versesCount} {meta.versesCount === 1 ? 'verse' : 'verses'}
          </p>
        </div>
        <button
          type="button"
          onClick={onPlay}
          className="inline-flex h-12 min-w-[9.5rem] items-center justify-center gap-2 self-end rounded-2xl bg-card px-5 font-semibold text-primary shadow-card transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary active:scale-[0.97] motion-reduce:active:scale-100"
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : isPlaying ? (
            <Pause className="h-5 w-5" fill="currentColor" aria-hidden="true" />
          ) : (
            <Play className="h-5 w-5" fill="currentColor" aria-hidden="true" />
          )}
          {label}
        </button>
      </div>
    </section>
  );
}
