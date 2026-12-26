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

  const withBismillah = meta.id !== 1 && meta.id !== 9;
  return (
    // The kit's surah card: violet gradient, title, meaning, a rule, place and length, then the bismillah
    <section aria-label={`Surah ${meta.name}`} className="kit-gradient relative overflow-hidden rounded-[1.25rem] px-5 pb-5 pt-6 text-center shadow-[0_18px_34px_-16px_rgba(103,44,188,.7)]">
      <svg aria-hidden="true" viewBox="0 0 200 120" className="pointer-events-none absolute -bottom-6 -right-8 h-40 w-auto opacity-[0.12]">
        <path d="M100 30 C75 14 40 12 10 22 L14 100 C46 90 78 92 100 106 C122 92 154 90 186 100 L190 22 C160 12 125 14 100 30 Z" fill="#fff" />
      </svg>
      <h2 className="relative text-[1.65rem] font-semibold leading-tight">{meta.name}</h2>
      <p className="relative mt-1 text-[0.95rem] text-white/90">{meta.englishName}</p>
      <div className="relative mx-auto my-4 h-px w-3/5 bg-white/35" aria-hidden="true" />
      <p className="relative text-[0.8rem] font-medium uppercase tracking-wide text-white/95">
        {meta.revelationType} • {meta.versesCount} {meta.versesCount === 1 ? 'verse' : 'verses'}
      </p>
      {withBismillah && (
        <p lang="ar" dir="rtl" className="relative mt-4 font-quran text-[1.7rem] leading-[1.7]">
          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </p>
      )}
      <button
        type="button"
        onClick={onPlay}
        className="relative mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-[0.95rem] font-semibold text-[#672CBC] shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#9055FF]"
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
    </section>
  );
}
