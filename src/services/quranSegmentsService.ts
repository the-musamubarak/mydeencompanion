/**
 * Word-level audio timings for the follow-along highlight.
 *
 * The timings ship inside the app (public/timings, built by scripts/build-word-timings.mjs from quran-align,
 * CC BY 4.0), so highlighting works offline and does not depend on any web service. The previous source,
 * api.quran.com, was deprecated on 2026-12-01 and its replacement needs a secret key that cannot live in an app.
 *
 * Each ayah maps to [firstWord, endWord, startMs, endMs] entries: 0-based words, end exclusive.
 */
export type VerseSegments = Record<number, number[][]>;

const cache = new Map<string, Promise<VerseSegments | null>>();
let available: Promise<Set<string>> | null = null;

const base = () => `${import.meta.env.BASE_URL ?? '/'}timings/`.replace(/\/{2,}/g, '/');

/** Reciters that have exact timings. Others keep the proportional estimate. */
function reciterIdsWithTimings(): Promise<Set<string>> {
  available ??= fetch(`${base()}index.json`)
    .then((r) => (r.ok ? r.json() : { reciters: {} }))
    .then((j) => new Set<string>(Object.keys(j.reciters ?? {})))
    .catch(() => new Set<string>());
  return available;
}

export function fetchSurahSegments(surahNumber: number, reciterId: string): Promise<VerseSegments | null> {
  const key = `${reciterId}:${surahNumber}`;
  let hit = cache.get(key);
  if (!hit) {
    hit = reciterIdsWithTimings()
      .then((ids) => (ids.has(reciterId) ? fetch(`${base()}${reciterId}/${String(surahNumber).padStart(3, '0')}.json`) : null))
      .then(async (response) => (response && response.ok ? ((await response.json()) as VerseSegments) : null))
      .catch((error) => {
        console.warn('Word timings unavailable, using estimate:', error);
        cache.delete(key); // allow a retry
        return null;
      });
    cache.set(key, hit);
  }
  return hit;
}
