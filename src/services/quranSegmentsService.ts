import { quranRecitationIds } from '@/services/quranService';

export type VerseSegments = Record<number, number[][]>;

const segmentCache = new Map<string, Promise<VerseSegments>>();

export function fetchSurahSegments(surahNumber: number, reciterId: string): Promise<VerseSegments | null> {
  const recitationId = quranRecitationIds[reciterId];
  if (!recitationId) return Promise.resolve(null);

  const cacheKey = `${surahNumber}:${recitationId}`;
  const cached = segmentCache.get(cacheKey);
  if (cached) return cached;

  const request = fetch(
    `https://api.quran.com/api/v4/verses/by_chapter/${surahNumber}?words=true&per_page=300&audio=${recitationId}`
  )
    .then(async (response) => {
      if (!response.ok) throw new Error(`Segment request failed: ${response.status}`);
      const data = await response.json();
      const segments: VerseSegments = {};
      for (const verse of data.verses ?? []) {
        const verseNumber = Number(verse.verse_number);
        if (!verseNumber) continue;
        segments[verseNumber] = (verse.audio?.segments ?? []).map((segment: (number | string)[]) =>
          segment.map((value) => Number(value)).filter((value) => Number.isFinite(value))
        );
      }
      return segments;
    })
    .catch((error) => {
      console.warn('Exact word timings unavailable:', error);
      segmentCache.delete(cacheKey);
      return {} as VerseSegments;
    });

  segmentCache.set(cacheKey, request);
  return request;
}
