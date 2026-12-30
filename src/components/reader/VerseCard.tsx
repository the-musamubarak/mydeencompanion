import { Fragment, memo } from 'react';
import { BookmarkCheck, Bookmark, Copy, Loader2, Pause, Play, Share2, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VerseExtras } from '@/services/quranDataService';
import type { QuranVerse } from '@/services/quranService';
import type { ReciterTiming, WordPart } from './readerText';
import { toWords } from './readerText';
import { useWordFollow } from './useWordFollow';
import { useWordTap } from './useWordTap';
import { TranslationText } from './TranslationText';
import type { ContentLang, VerseTranslation } from '@/services/translations';

interface VerseCardProps {
  verse: QuranVerse;
  isActive: boolean;
  isPlaying: boolean;
  isLoading: boolean;
  /** Length of this ayah's audio in seconds (0 for verses not playing). */
  duration: number;
  /** How far ahead of the audio clock the highlight runs, in ms. */
  highlightLeadMs: number;
  readerSize: number;
  readerLeading: number;
  showArabic: boolean;
  showTranslit: boolean;
  showTranslation: boolean;
  /** The chosen translation of this ayah, once loaded. */
  translation?: VerseTranslation;
  translationLang: ContentLang;
  /** Colour-coded text: tajweed on the Arabic and on the transliteration. */
  colors: boolean;
  /** Offline tajweed spans and transliteration for this ayah. */
  extras?: VerseExtras;
  follow: boolean;
  /** Highlight timing for the selected reciter. */
  timing: ReciterTiming;
  /** Audio playback speed, used to keep estimated word timing aligned. */
  playbackSpeed: number;
  /** Exact millisecond word segments (bundled quran-align timings), when available. */
  segments?: number[][];
  bookmarked: boolean;
  onPlay: (id: number) => void;
  onTogglePlay: () => void;
  onCopy: (verse: QuranVerse) => void;
  onShare: (verse: QuranVerse) => void;
  onBookmark: (id: number) => void;
  /** This ayah is in the reader's favourites (only this one, not the whole surah). */
  favorite: boolean;
  onToggleFavorite: (id: number) => void;
  registerRef: (id: number, el: HTMLElement | null) => void;
  /** A word was tapped (0-based). */
  onWord: (ayah: number, word: number) => void;
  /** The word open in the word sheet, if it is in this ayah. */
  studied?: number;
}

/**
 * Word states while a verse is followed: the word being recited sits on a solid highlight with ink-coloured letters
 * (tajweed colours return when it is done), recited words stay full strength, and words still to come are dimmed.
 * No fade: the highlight moves the instant the reciter does.
 */
type WordState = 'now' | 'done' | 'todo' | 'off';
const wordClass = (state: WordState) =>
  cn(
    state === 'now' && 'word-now',
    state === 'todo' && 'word-todo'
  );
const stateOf = (i: number, active: number, tracking: boolean): WordState =>
  !tracking ? 'off' : i === active ? 'now' : active >= 0 && i < active ? 'done' : 'todo';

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

/** Render parts with the characters in [from, to) (code points) highlighted, keeping each part's colour. */
function renderPartsRange(parts: WordPart[], range: [number, number] | null) {
  if (!range) return renderParts(parts);
  const [from, to] = range;
  const nodes: React.ReactNode[] = [];
  let pos = 0;
  parts.forEach((part, i) => {
    const cps = Array.from(part.text);
    const start = pos;
    pos += cps.length;
    const a = Math.max(from, start);
    const b = Math.min(to, pos);
    if (b <= a) {
      nodes.push(<span key={i} className={part.cls}>{part.text}</span>);
      return;
    }
    const pre = cps.slice(0, a - start).join('');
    const mid = cps.slice(a - start, b - start).join('');
    const post = cps.slice(b - start).join('');
    if (pre) nodes.push(<span key={`${i}a`} className={part.cls}>{pre}</span>);
    nodes.push(<span key={`${i}b`} className={cn(part.cls, 'translit-now')}>{mid}</span>);
    if (post) nodes.push(<span key={`${i}c`} className={part.cls}>{post}</span>);
  });
  return nodes;
}

function renderWords(words: WordPart[][], active: number, tracking: boolean, studied?: number) {
  return words.map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className={cn(wordClass(stateOf(i, active, tracking)), i === studied && 'word-studied')}>{renderParts(word)}</span>
    </Fragment>
  ));
}

function VerseCardImpl(p: VerseCardProps) {
  const { verse } = p;
  const tracking = p.isActive && p.follow;
  const f = useWordFollow({
    text: verse.text,
    extras: p.extras,
    colors: p.colors,
    isActive: p.isActive,
    follow: p.follow,
    withTranslit: p.showTranslit,
    segments: p.segments,
    duration: p.duration,
    timing: p.timing,
    playbackSpeed: p.playbackSpeed,
    leadMs: p.highlightLeadMs,
  });
  const { arabicParts, translitParts, arabicWords, translitWords, translitRange } = f;
  const tapWord = useWordTap(verse, p.onWord);
  const words = arabicWords ?? (p.studied !== undefined ? toWords(arabicParts) : null);
  const tm = p.extras?.tm;
  const hasTranslit = p.showTranslit && !!translitParts;
  const showingThis = p.isActive && p.isPlaying;
  const progress = f.progress;
  const rule = 'border-t border-border/60';

  return (
    <article
      data-verse-id={verse.id}
      ref={(el) => p.registerRef(verse.id, el)}
      aria-current={p.isActive ? 'true' : undefined}
      className={cn(
        'relative overflow-hidden',
        '[content-visibility:auto] [contain-intrinsic-size:auto_340px]',
        p.isActive
          ? 'my-2 rounded-[1.75rem] bg-card shadow-[0_0_0_1.5px_hsl(var(--lapis-soft)),0_18px_34px_-20px_hsl(var(--lapis)/0.45)]'
          : 'border-b border-border'
      )}
    >
      {/* The kit's ayah bar: number on the left, actions on the right */}
      <div className="mx-2 mt-2 flex items-center justify-between rounded-[0.9rem] bg-muted pl-2.5 pr-1 text-primary">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-[0.75rem] font-medium tabular-nums text-primary-foreground" aria-label={`Verse ${verse.id}`}>
          {verse.id}
        </span>
        <div className="flex items-center">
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
            <Copy className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
          </IconButton>
          <IconButton
            label={p.bookmarked ? `Remove bookmark from verse ${verse.id}` : `Bookmark verse ${verse.id}`}
            pressed={p.bookmarked}
            onClick={() => p.onBookmark(verse.id)}
          >
            {p.bookmarked ? (
              <BookmarkCheck className="h-5 w-5" fill="currentColor" aria-hidden="true" />
            ) : (
              <Bookmark className="h-5 w-5" aria-hidden="true" />
            )}
          </IconButton>
          <IconButton
            label={p.favorite ? `Remove verse ${verse.id} from favourites` : `Add verse ${verse.id} to favourites`}
            pressed={p.favorite}
            onClick={() => p.onToggleFavorite(verse.id)}
          >
            <Heart
              className={cn('h-5 w-5 transition-transform', p.favorite && 'scale-110 text-destructive')}
              fill={p.favorite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </IconButton>
          <IconButton label={`Share verse ${verse.id}`} onClick={() => p.onShare(verse)}>
            <Share2 className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      {p.showArabic && (
        <div className="px-4 pb-3 pt-4">
          <p
            className="quran-text cursor-pointer"
            dir="rtl"
            lang="ar"
            onClick={tapWord}
            style={{ fontSize: `${p.readerSize}rem`, lineHeight: p.readerLeading }}
          >
            {words ? renderWords(words, f.activeArabic, tracking, p.studied) : renderParts(arabicParts)}
          </p>
          {/* The same thing for keyboards and screen readers */}
          <button
            type="button"
            onClick={() => p.onWord(verse.id, 0)}
            className="sr-only focus-visible:not-sr-only focus-visible:mt-2 focus-visible:rounded-full focus-visible:bg-primary focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:text-primary-foreground"
          >
            Study verse {verse.id} word by word
          </button>
        </div>
      )}

      {hasTranslit && translitParts && (
        <div className="px-4 pb-3">
          <p className="text-[0.95rem] leading-relaxed text-muted-foreground">
            {tm && tracking
              ? renderPartsRange(translitParts, translitRange)
              : translitWords
                ? renderWords(translitWords, f.activeTranslit, tracking)
                : renderParts(translitParts)}
          </p>
        </div>
      )}

      {p.showTranslation && p.translation && (
        <TranslationText verseId={verse.id} text={p.translation.text} notes={p.translation.notes} lang={p.translationLang} />
      )}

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
