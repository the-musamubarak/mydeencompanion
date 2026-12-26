import { Fragment, memo } from 'react';
import { cn } from '@/lib/utils';
import type { VerseExtras } from '@/services/quranDataService';
import type { QuranVerse } from '@/services/quranService';
import type { ReciterTiming, WordPart } from './readerText';
import { toWords } from './readerText';
import { useWordFollow } from './useWordFollow';
import { useWordTap } from './useWordTap';

interface MushafVerseProps {
  verse: QuranVerse;
  isActive: boolean;
  isPlaying: boolean;
  colors: boolean;
  extras?: VerseExtras;
  follow: boolean;
  segments?: number[][];
  duration: number;
  timing: ReciterTiming;
  playbackSpeed: number;
  highlightLeadMs: number;
  onPlay: (id: number) => void;
  onTogglePlay: () => void;
  registerRef: (id: number, el: HTMLElement | null) => void;
  /** A word was tapped (0-based). */
  onWord: (ayah: number, word: number) => void;
  /** The word open in the word sheet, if it is in this ayah. */
  studied?: number;
}

const parts = (ps: WordPart[]) =>
  ps.map((part, i) => (
    <span key={i} className={part.cls}>
      {part.text}
    </span>
  ));

/** One ayah in the page (mushaf) view, following the recitation word by word like the verse cards do. */
function MushafVerseImpl(p: MushafVerseProps) {
  const { verse } = p;
  const tracking = p.isActive && p.follow;
  const f = useWordFollow({
    text: verse.text,
    extras: p.extras,
    colors: p.colors,
    isActive: p.isActive,
    follow: p.follow,
    withTranslit: false,
    segments: p.segments,
    duration: p.duration,
    timing: p.timing,
    playbackSpeed: p.playbackSpeed,
    leadMs: p.highlightLeadMs,
  });
  const tapWord = useWordTap(verse, p.onWord);
  const words = f.arabicWords ?? (p.studied !== undefined ? toWords(f.arabicParts) : null);

  return (
    <span
      data-verse-id={verse.id}
      ref={(el) => p.registerRef(verse.id, el)}
      aria-current={p.isActive ? 'true' : undefined}
      className={cn(
        'rounded-md px-0.5',
        p.isActive ? (tracking ? 'text-foreground' : 'bg-primary/15 text-primary') : 'text-foreground hover:bg-muted/60'
      )}
    >
      <span data-words className="cursor-pointer" onClick={tapWord}>
      {words
        ? words.map((word, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span
                className={cn(
                  i === f.activeArabic && 'word-now',
                  f.arabicWords && (f.activeArabic < 0 || i > f.activeArabic) && 'word-todo',
                  i === p.studied && 'word-studied'
                )}
              >
                {parts(word)}
              </span>
            </Fragment>
          ))
        : parts(f.arabicParts)}
      </span>
      <button
        type="button"
        aria-label={p.isPlaying ? `Pause ayah ${verse.id}` : `Play ayah ${verse.id}`}
        onClick={() => (p.isPlaying ? p.onTogglePlay() : p.onPlay(verse.id))}
        className="verse-ornament cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {verse.id}
      </button>{' '}
    </span>
  );
}

export const MushafVerse = memo(MushafVerseImpl);
