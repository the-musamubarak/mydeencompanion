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

  // A stand-alone waqf or other annotation mark is not a spoken word: fold it into the previous word. A mark that
  // opens the verse (the ۞ section sign) has no previous word, so it rides along with the first real word instead;
  // otherwise it would become a phantom "word 0" and push every highlight in that verse one word early.
  const merged: Word[] = [];
  let leading: Word | null = null;
  for (const w of words) {
    const bare = w.map((p) => p.text).join('').replace(ARABIC_MARKS, '');
    if (bare === '') {
      if (merged.length) {
        const prev = merged[merged.length - 1];
        prev.push({ text: ' ' }, ...w);
        prev.end = w.end ?? prev.end;
      } else {
        leading = leading ? (Object.assign([...leading, { text: ' ' }, ...w], { start: leading.start, end: w.end }) as Word) : w;
      }
      continue;
    }
    if (leading) {
      const joined = Object.assign([...leading, { text: ' ' }, ...w], { start: leading.start, end: w.end }) as Word;
      merged.push(joined);
      leading = null;
    } else merged.push(w);
  }
  if (leading && !merged.length) merged.push(leading);
  return merged;
}

// Arabic diacritics, Quranic annotation marks and tatweel carry no extra recitation time of their own.
const ARABIC_MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DE\u06E9]/g;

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
  // `currentTime` is a position in the recording (media time), and so are lead and tail: they compare directly at
  // any playback speed. (Dividing them by the speed, as an earlier version did, made the estimate drift at 0.5x/2x.)
  void playbackSpeed;
  const lead = timing.lead;
  const tail = timing.tail;
  const elapsed = currentTime;
  const span = Math.max(duration - lead - tail, duration * 0.4);

  return Math.min(Math.max((elapsed - lead) / span, 0), 1);
}

/** Default look-ahead for the highlight, in milliseconds. See `highlightTime`. */
export const DEFAULT_HIGHLIGHT_LEAD_MS = 60;
/** Range offered in settings. Bluetooth earphones typically need +150 to +250 ms. */
export const HIGHLIGHT_LEAD_RANGE = { min: -200, max: 400, step: 20 } as const;

/**
 * The recording position to highlight at: the audio clock plus a small look-ahead.
 *
 * The position is read once per screen frame and the page needs another frame or two to paint, so without a lead the
 * highlight lands 30–60 ms after the sound; earphones over Bluetooth add 150–250 ms more. The lead is in real time,
 * so it covers `leadMs × speed` of recording.
 */
export function highlightTime(currentTime: number, leadMs: number, playbackSpeed = 1): number {
  const speed = Math.min(Math.max(playbackSpeed || 1, 0.5), 2);
  return Math.max(0, currentTime + (leadMs / 1000) * speed);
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

/**
 * Word being recited at `currentTime`, from word-level timings ([firstWord, endWord, startMs, endMs], 0-based and
 * end-exclusive, as produced by scripts/build-word-timings.mjs).
 *
 * The word stays lit through the short silences between words (the last segment that has started wins), so the
 * highlight never drops out or falls back to a guess mid-verse. Before the first word it returns -1, and after the
 * last word it keeps the last word lit until the ayah ends.
 */
export function activeSegmentWordIndex(
  segments: number[][] | undefined,
  currentTime: number,
  wordCount: number
): number {
  if (!segments?.length || wordCount <= 0) return -1;

  const timeMs = Math.max(0, currentTime * 1000);
  let hit: number[] | null = null;
  for (const segment of segments) {
    if (segment.length < 4) continue;
    if (Number(segment[2]) <= timeMs) hit = segment;
    else break; // segments are in time order
  }
  if (!hit) return -1;

  const from = Math.max(0, Number(hit[0]));
  const to = Math.min(wordCount - 1, Number(hit[1]) - 1);
  const startMs = Number(hit[2]);
  const endMs = Number(hit[3]);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return -1;
  if (to <= from) return Math.max(0, Math.min(wordCount - 1, from));

  // A segment that spans several words (rare): spread them evenly across it.
  const fraction = endMs > startMs ? Math.min(Math.max((timeMs - startMs) / (endMs - startMs), 0), 0.9999) : 0;
  return Math.max(0, Math.min(wordCount - 1, from + Math.floor(fraction * (to - from + 1))));
}

/**
 * True when the timings can be trusted for this ayah: the number of words they describe equals the number of
 * words we display, and they fit the audio. Anything else falls back to the proportional estimate.
 */
export function segmentsMatch(segments: number[][] | undefined, wordCount: number, audioDuration: number): boolean {
  if (!segments?.length || wordCount <= 0) return false;
  const lastWord = Math.max(...segments.map((s) => Number(s[1])));
  if (lastWord !== wordCount) return false;
  if (audioDuration > 0) {
    const lastEndMs = Math.max(...segments.map((s) => Number(s[3])));
    // The timings were measured on the same recording; allow encoder padding but reject a different take.
    if (lastEndMs > audioDuration * 1000 + 600 || lastEndMs < audioDuration * 1000 * 0.45) return false;
  }
  return true;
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
