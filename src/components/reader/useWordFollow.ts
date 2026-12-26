import { useMemo } from 'react';
import type { VerseExtras } from '@/services/quranDataService';
import { usePlaybackTime } from '@/hooks/playbackClock';
import {
  type ReciterTiming,
  type Word,
  type WordPart,
  activeSegmentWordIndex,
  activeWordIndex,
  highlightTime,
  recitationFraction,
  runsToParts,
  segmentsMatch,
  spansToParts,
  toWords,
  wordWeights,
} from './readerText';

export interface WordFollowInput {
  text: string;
  extras?: VerseExtras;
  /** Tajweed colours on. */
  colors: boolean;
  /** This verse is the one playing. */
  isActive: boolean;
  /** Word-by-word follow is switched on. */
  follow: boolean;
  /** Transliteration is shown (only then are its words worked out). */
  withTranslit: boolean;
  /** Exact word timings for this ayah, when the reciter has them. */
  segments?: number[][];
  duration: number;
  timing: ReciterTiming;
  playbackSpeed: number;
  /** Look-ahead in ms (see `highlightTime`). */
  leadMs: number;
}

export interface WordFollow {
  arabicParts: WordPart[];
  translitParts: WordPart[] | null;
  /** The Arabic split into words; null when not following. */
  arabicWords: Word[] | null;
  /** Transliteration words, only for old data without the word map. */
  translitWords: Word[] | null;
  /** Index of the word being recited; -1 before the first word or when not following. */
  activeArabic: number;
  /** Code-point range of the transliteration of that word, when the data has the word map. */
  translitRange: [number, number] | null;
  /** Transliteration word index for old data without the word map; -1 otherwise. */
  activeTranslit: number;
  /** Exact timings were used (false: letter-count estimate). */
  exact: boolean;
  /** 0..1 through the ayah's audio, for a progress line. */
  progress: number;
}

/**
 * Which word of a verse is being recited right now. Only the playing verse subscribes to the playback clock, so the
 * other verses on screen never re-render while audio plays.
 */
export function useWordFollow(p: WordFollowInput): WordFollow {
  const tracking = p.isActive && p.follow;
  const clock = usePlaybackTime(p.isActive);

  const arabicParts = useMemo<WordPart[]>(
    () => (p.colors && p.extras?.tj.length ? spansToParts(p.text, p.extras.tj) : [{ text: p.text }]),
    [p.colors, p.extras, p.text]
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
    () => (tracking && p.withTranslit && translitParts && !p.extras?.tm ? toWords(translitParts) : null),
    [tracking, p.withTranslit, translitParts, p.extras]
  );
  const exact = useMemo(
    () => !!arabicWords && segmentsMatch(p.segments, arabicWords.length, p.duration),
    [arabicWords, p.segments, p.duration]
  );

  let activeArabic = -1;
  if (arabicWords) {
    const t = highlightTime(clock, p.leadMs, p.playbackSpeed);
    activeArabic = exact
      ? activeSegmentWordIndex(p.segments, t, arabicWords.length)
      : activeWordIndex(arabicWeights, recitationFraction(t, p.duration, p.timing, p.playbackSpeed));
  }

  // The transliteration follows the very same Arabic word. With the word map it lights exactly the Latin letters
  // that word produced; without it (older data) it falls back to scaling the word position.
  const tm = p.extras?.tm;
  const translitRange: [number, number] | null =
    tracking && tm && activeArabic >= 0 && tm[activeArabic * 2 + 1] !== undefined
      ? [tm[activeArabic * 2], tm[activeArabic * 2 + 1]]
      : null;
  const activeTranslit =
    translitWords && arabicWords && activeArabic >= 0
      ? Math.min(translitWords.length - 1, Math.floor(((activeArabic + 0.5) * translitWords.length) / arabicWords.length))
      : -1;

  const progress = p.isActive && p.duration > 0 ? Math.min(Math.max(clock / p.duration, 0), 1) : 0;

  return { arabicParts, translitParts, arabicWords, translitWords, activeArabic, translitRange, activeTranslit, exact, progress };
}
