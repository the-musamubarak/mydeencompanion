/**
 * Text helpers for the reader: splitting verses into words, and estimating which word
 * is being recited from the audio position.
 *
 * Word follow-along is an ESTIMATE. The per-ayah audio files carry no word timings, so the
 * position is spread across words in proportion to their letter count. It tracks the
 * recitation closely for steady reciters and can drift on long madd or pauses.
 */

import { groupClass, type TajweedSpan } from '@/services/quranDataService';

export interface WordPart {
  text: string;
  /** Colour class (e.g. `tj-madd`) for this part of the word. */
  cls?: string;
}
/** A word is its coloured parts plus where it sits in the verse (code-point offsets). */
export type Word = WordPart[] & { start?: number; end?: number };

/** Split styled parts (e.g. tajweed segments) into whole words, keeping each part's colour. */
export function toWords(parts: WordPart[]): Word[] {
  const words: Word[] = [];
  let current: Word = [];
  let pos = 0; // code points consumed so far
  for (const part of parts) {
    for (const chunk of part.text.split(/(\s+)/)) {
      if (chunk === '') continue;
      const len = Array.from(chunk).length;
      if (/^\s+$/.test(chunk)) {
        if (current.length) {
          words.push(current);
          current = [];
        }
      } else {
        if (!current.length) current.start = pos;
        current.push({ text: chunk, cls: part.cls });
        current.end = pos + len;
      }
      pos += len;
    }
  }
  if (current.length) words.push(current);

  // A stand-alone waqf or other annotation mark is not a spoken word: fold it into the previous word.
  const merged: Word[] = [];
  for (const w of words) {
    const bare = w.map((p) => p.text).join('').replace(ARABIC_MARKS, '');
    if (bare === '' && merged.length) {
      const prev = merged[merged.length - 1];
      prev.push({ text: ' ' }, ...w);
      prev.end = w.end ?? prev.end;
    }
    else merged.push(w);
  }
  return merged;
}

// Arabic diacritics, Quranic annotation marks and tatweel carry no extra recitation time of their own.
const ARABIC_MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

/** How the highlight is timed for one reciter. Reciters differ, so each keeps its own. */
export interface ReciterTiming {
  /** Seconds of silence before the first word. */
  lead: number;
  /** Seconds of silence after the last word. */
  tail: number;
  /** How strongly this reciter stretches madd and ghunnah (1 = typical). */
  madd: number;
}
export const DEFAULT_TIMING: ReciterTiming = { lead: 0.25, tail: 0.45, madd: 1 };

// The reciter stops on the last word of an ayah, which takes about two more counts.
const VERSE_END_PAUSE = 2;

/**
 * Estimated spoken length of each word, in counts: one per letter, plus the extra time madd and nasal
 * elongation take (hints from the tajweed data, scaled by the reciter's elongation).
 */
export function wordWeights(words: Word[], hints: [number, number][], madd: number): number[] {
  return words.map((word, i) => {
    const letters = Math.max(word.map((p) => p.text).join('').replace(ARABIC_MARKS, '').length, 1);
    let extra = 0;
    if (word.start !== undefined && word.end !== undefined) {
      for (const [at, counts] of hints) if (at >= word.start && at < word.end) extra += counts;
    }
    return letters + extra * madd + (i === words.length - 1 ? VERSE_END_PAUSE : 0);
  });
}

export function latinWeight(word: string): number {
  const letters = word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}]/gu, '').length;
  return Math.max(letters, 1);
}

/** How far through the spoken part of the ayah we are, 0..1. */
export function recitationFraction(
  currentTime: number,
  duration: number,
  timing: ReciterTiming = DEFAULT_TIMING,
  playbackSpeed = 1
): number {
  if (!duration || duration <= 0) return 0;
  const speed = Math.min(Math.max(playbackSpeed, 0.5), 2);

  // Every timing value is a position in the recording, so the measured position
  // and the lead/tail offsets must be compared at the same playback speed.
  const lead = timing.lead / speed;
  const tail = timing.tail / speed;
  const elapsed = currentTime;
  const span = Math.max(duration - lead - tail, duration * 0.4);

  return Math.min(Math.max((elapsed - lead) / span, 0), 1);
}

/** Index of the word being recited, given each word's weight and the fraction elapsed. */
export function activeWordIndex(weights: number[], fraction: number): number {
  const total = weights.reduce((a, b) => a + b, 0);
  if (!total) return -1;
  const target = Math.min(fraction, 0.9999) * total;
  let acc = 0;
  for (let i = 0; i < weights.length; i++) {
    acc += weights[i];
    if (target < acc) return i;
  }
  return weights.length - 1;
}

/** Find the exact word index from Quran.com millisecond word segments. */
export function activeSegmentWordIndex(
  segments: number[][] | undefined,
  currentTime: number,
  wordCount: number
): number {
  if (!segments?.length || wordCount <= 0) return -1;

  const timeMs = Math.max(0, currentTime * 1000);
  for (const segment of segments) {
    if (segment.length < 4) continue;
    const startWord = Number(segment[0]);
    const endWord = Number(segment[1]);
    const startMs = Number(segment[2]);
    const endMs = Number(segment[3]);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) continue;
    if (timeMs < startMs || timeMs > endMs) continue;

    const from = Math.max(0, startWord);
    const to = Math.min(wordCount - 1, endWord - 1);
    if (to <= from) return Math.max(0, Math.min(wordCount - 1, from));

    const fraction = endMs > startMs ? (timeMs - startMs) / (endMs - startMs) : 0;
    return Math.max(0, Math.min(wordCount - 1, from + Math.floor(fraction * (to - from + 1))));
  }
  return -1;
}

/** Cut Arabic text into parts, colouring the tajweed spans. Offsets are in code points. */
export function spansToParts(text: string, spans: TajweedSpan[]): WordPart[] {
  const cps = Array.from(text);
  const parts: WordPart[] = [];
  let pos = 0;
  for (const [start, end, group] of spans) {
    if (start < pos || end > cps.length) continue; // spans are sorted and non-overlapping; skip anything odd
    if (start > pos) parts.push({ text: cps.slice(pos, start).join('') });
    parts.push({ text: cps.slice(start, end).join(''), cls: groupClass(group) });
    pos = end;
  }
  if (pos < cps.length) parts.push({ text: cps.slice(pos).join('') });
  return parts;
}

/** Transliteration runs as parts; pass colorize=false for plain text. */
export function runsToParts(runs: (string | number)[], colorize: boolean): WordPart[] {
  const parts: WordPart[] = [];
  for (let i = 0; i + 1 < runs.length; i += 2) {
    parts.push({ text: runs[i] as string, cls: colorize ? groupClass(runs[i + 1] as number) : undefined });
  }
  return parts;
}
