import { Fragment, memo, useMemo } from 'react';
import { BookmarkCheck, Bookmark, Copy, Loader2, Pause, Play, Share2, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VerseExtras } from '@/services/quranDataService';
import type { QuranVerse } from '@/services/quranService';
import {
  WordPart,
  activeWordIndex,
  ReciterTiming,
  recitationFraction,
  runsToParts,
  spansToParts,
  toWords,
  wordWeights,
  activeSegmentWordIndex,
} from './readerText';

interface VerseCardProps {
  verse: QuranVerse;
  isActive: boolean;
  isPlaying: boolean;
  isLoading: boolean;
  /** Audio position inside this ayah. Pass 0 for inactive cards so memoisation holds. */
  currentTime: number;
  duration: number;
  readerSize: number;
  readerLeading: number;
  showArabic: boolean;
  showTranslit: boolean;
  showTranslation: boolean;
  /** Colour-coded text: tajweed on the Arabic and on the transliteration. */
  colors: boolean;
  /** Offline tajweed spans and transliteration for this ayah. */
  extras?: VerseExtras;
  follow: boolean;
  /** Highlight timing for the selected reciter. */
  timing: ReciterTiming;
  /** Audio playback speed, used to keep estimated word timing aligned. */
  playbackSpeed: number;
  /** Exact millisecond word segments from Quran.com, when available. */
  segments?: number[][];
  bookmarked: boolean;
  onPlay: (id: number) => void;
  onTogglePlay: () => void;
  onCopy: (verse: QuranVerse) => void;
  onShare: (verse: QuranVerse) => void;
  onBookmark: (id: number) => void;
  favoriteSurah: boolean;
  onToggleFavoriteSurah: () => void;
  registerRef: (id: number, el: HTMLElement | null) => void;
}

const wordClass = (on: boolean) =>
  cn('rounded-md transition-colors duration-150 motion-reduce:transition-none', on && 'bg-primary/20');

function IconButton({
  label,
  onClick,
  children,
  pressed,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      {children}
    </button>
  );
}

function renderParts(parts: WordPart[]) {
  return parts.map((part, i) => (
    <span key={i} className={part.cls}>
      {part.text}
    </span>
  ));
}

function renderWords(words: WordPart[][], active: number) {
  return words.map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className={wordClass(i === active)}>{renderParts(word)}</span>
    </Fragment>
  ));
}

function VerseCardImpl(p: VerseCardProps) {
  const { verse } = p;
  const tracking = p.isActive && p.follow;
  const fraction = tracking
    ? recitationFraction(p.currentTime, p.duration, p.timing, p.playbackSpeed)
    : 0;

  const arabicParts = useMemo<WordPart[]>(
    () => (p.colors && p.extras?.tj.length ? spansToParts(verse.text, p.extras.tj) : [{ text: verse.text }]),
    [p.colors, p.extras, verse.text]
  );
  const translitParts = useMemo<WordPart[] | null>(
    () => (p.extras?.tr.length ? runsToParts(p.extras.tr, p.colors) : null),
    [p.extras, p.colors]
  );

  // The Arabic words set the pace for both layers, so they always highlight together even when Arabic is hidden.
  const arabicWords = useMemo(() => (tracking ? toWords(arabicParts) : null), [tracking, arabicParts]);
  const arabicWeights = useMemo(
    () => (arabicWords ? wordWeights(arabicWords, p.extras?.tw ?? [], p.timing.madd) : []),
    [arabicWords, p.extras, p.timing.madd]
  );

  const translitWords = useMemo(
    () => (tracking && p.showTranslit && translitParts ? toWords(translitParts) : null),
    [tracking, p.showTranslit, translitParts]
  );

  const activeArabic = arabicWords ? activeWordIndex(arabicWeights, fraction) : -1;
  const exactActiveArabic =
    p.segments && arabicWords
      ? activeSegmentWordIndex(p.segments, p.currentTime, arabicWords.length)
      : -1;
  const resolvedActiveArabic =
    exactActiveArabic >= 0 ? exactActiveArabic : activeArabic;
  // Same position in the transliteration: identical index when the word counts match (the usual case), scaled otherwise.
  const activeTranslit =
    translitWords && arabicWords && resolvedActiveArabic >= 0
      ? Math.min(translitWords.length - 1, Math.floor(((resolvedActiveArabic + 0.5) * translitWords.length) / arabicWords.length))
      : -1;

  const hasTranslit = p.showTranslit && !!translitParts;
  const showingThis = p.isActive && p.isPlaying;
  const progress = p.isActive && p.duration > 0 ? Math.min(Math.max(p.currentTime / p.duration, 0), 1) : 0;
  const rule = 'border-t border-border/70';

  return (
    <article
      data-verse-id={verse.id}
      ref={(el) => p.registerRef(verse.id, el)}
      aria-current={p.isActive ? 'true' : undefined}
      className={cn(
        'relative overflow-hidden rounded-3xl border bg-card shadow-card transition-colors duration-300 motion-reduce:transition-none',
        '[content-visibility:auto] [contain-intrinsic-size:auto_340px]',
        p.isActive ? 'border-primary/50 ring-2 ring-primary/25' : 'border-border/70'
      )}
    >
      {p.showArabic && (
        <div className="px-5 pb-4 pt-5">
          <p
            className="quran-text"
            dir="rtl"
            lang="ar"
            style={{ fontSize: `${p.readerSize}rem`, lineHeight: p.readerLeading }}
          >
            {arabicWords ? renderWords(arabicWords, resolvedActiveArabic) : renderParts(arabicParts)}
          </p>
        </div>
      )}

      {hasTranslit && translitParts && (
        <div className={cn('px-5 py-4', p.showArabic && rule)}>
          <p className="text-lg leading-relaxed text-primary">
            {translitWords ? renderWords(translitWords, activeTranslit) : renderParts(translitParts)}
          </p>
        </div>
      )}

      {p.showTranslation && (
        <div className={cn('px-5 py-4', (p.showArabic || hasTranslit) && rule)}>
          <p className="text-base leading-relaxed text-foreground" lang="en">
            {verse.translation}
          </p>
        </div>
      )}

      <div className={cn('flex items-center gap-1 px-3 py-1.5', rule)}>
        <span
          className="w-9 text-center text-sm font-semibold tabular-nums text-muted-foreground"
          aria-label={`Verse ${verse.id}`}
        >
          {verse.id}
        </span>
        <div className="ml-auto flex items-center">
          <IconButton
            label={showingThis ? `Pause verse ${verse.id}` : `Play verse ${verse.id}`}
            onClick={() => (showingThis ? p.onTogglePlay() : p.onPlay(verse.id))}
          >
            {p.isActive && p.isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
            ) : showingThis ? (
              <Pause className="h-5 w-5 text-primary" fill="currentColor" aria-hidden="true" />
            ) : (
              <Play className="h-5 w-5 text-primary" fill="currentColor" aria-hidden="true" />
            )}
          </IconButton>
          <IconButton label={`Copy verse ${verse.id}`} onClick={() => p.onCopy(verse)}>
            <Copy className="h-5 w-5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label={p.bookmarked ? `Remove bookmark from verse ${verse.id}` : `Bookmark verse ${verse.id}`}
            pressed={p.bookmarked}
            onClick={() => p.onBookmark(verse.id)}
          >
            {p.bookmarked ? (
              <BookmarkCheck className="h-5 w-5 text-[hsl(var(--gold))]" fill="currentColor" aria-hidden="true" />
            ) : (
              <Bookmark className="h-5 w-5" aria-hidden="true" />
            )}
          </IconButton>
          <IconButton
            label={p.favoriteSurah ? 'Remove surah from favorites' : 'Add surah to favorites'}
            pressed={p.favoriteSurah}
            onClick={p.onToggleFavoriteSurah}
          >
            <Heart
              className={cn('h-5 w-5', p.favoriteSurah ? 'text-destructive' : 'text-muted-foreground')}
              fill={p.favoriteSurah ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </IconButton>
          <IconButton label={`Share verse ${verse.id}`} onClick={() => p.onShare(verse)}>
            <Share2 className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      {p.isActive && (
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary/15" aria-hidden="true">
          <div
            className="h-full bg-primary transition-[width] duration-300 ease-linear motion-reduce:transition-none"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      )}
    </article>
  );
}

export const VerseCard = memo(VerseCardImpl);
