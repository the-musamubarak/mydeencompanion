/**
 * Offline per-surah reading data built by scripts/build-quran-data.mjs:
 *  - tajweed colour spans over the Arabic text
 *  - transliteration (with long vowels) carrying the same colour groups
 * Each surah is its own lazily loaded chunk, so nothing here needs a network connection.
 */

/** [start, end, group] with code-point offsets into the verse's Arabic text. */
export type TajweedSpan = [start: number, end: number, group: number];
/** Alternating text and colour group: ["ʾi", 0, "nnā", 1, ...]. Group 0 means no colour. */
export type TranslitRuns = (string | number)[];
export interface VerseExtras {
  /** Arabic text (Tanzil Uthmani, unmodified). */
  a: string;
  /** English translation (Pickthall, public domain). */
  en: string;
  tj: TajweedSpan[];
  tr: TranslitRuns;
  /** Where each Arabic word falls in the joined transliteration: [start0, end0, start1, end1, ...], in code points. */
  tm?: number[];
  /** Timing hints [code-point index, extra counts] for madd and nasal elongation. */
  tw: [index: number, extra: number][];
}
export type SurahExtras = Record<number, VerseExtras>;

/** Colour groups, index = group code - 1. */
export const TAJWEED_LEGEND: { cls: string; label: string }[] = [
  { cls: 'tj-madd', label: 'Madd (elongation)' },
  { cls: 'tj-ghunnah', label: 'Ghunnah / Ikhfa' },
  { cls: 'tj-idgham', label: 'Idgham' },
  { cls: 'tj-iqlab', label: 'Iqlab' },
  { cls: 'tj-qalqalah', label: 'Qalqalah' },
  { cls: 'tj-silent', label: 'Silent letters' },
];

export const groupClass = (group: number): string | undefined =>
  group > 0 ? TAJWEED_LEGEND[group - 1]?.cls : undefined;

const loaders = import.meta.glob('../data/quran/*.json', { import: 'default' }) as Record<
  string,
  () => Promise<SurahExtras>
>;
const cache = new Map<number, Promise<SurahExtras>>();

export function loadSurahExtras(surah: number): Promise<SurahExtras> {
  let hit = cache.get(surah);
  if (!hit) {
    const load = loaders[`../data/quran/${String(surah).padStart(3, '0')}.json`];
    hit = load ? load() : Promise.reject(new Error(`No reading data for surah ${surah}`));
    hit.catch(() => cache.delete(surah)); // allow a retry
    cache.set(surah, hit);
  }
  return hit;
}
