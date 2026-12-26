import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  activeSegmentWordIndex,
  segmentsMatch,
  spansToParts,
  toWords,
} from '@/components/reader/readerText';
import type { SurahExtras } from '@/services/quranDataService';

const root = path.resolve(__dirname, '../..');
const surah = (n: number): SurahExtras =>
  JSON.parse(fs.readFileSync(path.join(root, 'src/data/quran', String(n).padStart(3, '0') + '.json'), 'utf8'));
const timings = (reciter: string, n: number): Record<string, number[][]> =>
  JSON.parse(fs.readFileSync(path.join(root, 'public/timings', reciter, String(n).padStart(3, '0') + '.json'), 'utf8'));
const wordsOf = (v: SurahExtras[number]) => toWords(spansToParts(v.a, v.tj));
const translit = (v: SurahExtras[number]) => Array.from(v.tr.filter((_, i) => i % 2 === 0).join(''));

describe('word splitting', () => {
  it('does not turn the section sign at the start of a verse into a word', () => {
    // 2:75 opens with the ۞ section sign; it has 19 spoken words
    const v = surah(2)[75];
    expect(v.a.trimStart().startsWith('۞')).toBe(true);
    const words = wordsOf(v);
    expect(words).toHaveLength(19);
    expect(words[0].map((p) => p.text).join('')).toContain('أَفَتَطْمَعُونَ');
  });

  it('agrees with the transliteration word map and the timings for every verse', () => {
    let checked = 0;
    for (let n = 1; n <= 114; n++) {
      const data = surah(n);
      for (const id of Object.keys(data)) {
        const v = data[Number(id)];
        expect(v.tm, `${n}:${id} has a word map`).toBeDefined();
        expect(v.tm!.length / 2, `${n}:${id} word map length`).toBe(wordsOf(v).length);
        checked++;
      }
    }
    expect(checked).toBe(6236);
  }, 30_000); // reads the whole Quran: slow on a busy computer
});

describe('transliteration word map', () => {
  it('points at the Latin letters of each Arabic word', () => {
    const v = surah(1)[1];
    const t = translit(v);
    const slice = (i: number) => t.slice(v.tm![i * 2], v.tm![i * 2 + 1]).join('');
    expect([0, 1, 2, 3].map(slice)).toEqual(['bismi', 'llāhi', 'r-raḥmāni', 'r-raḥīm']);
  });

  it('keeps one word lit as two Latin words when an Arabic word reads as two (yā ayyuhā)', () => {
    const v = surah(2)[21];
    const words = wordsOf(v);
    const t = translit(v);
    const lit = words.map((_, i) => t.slice(v.tm![i * 2], v.tm![i * 2 + 1]).join(''));
    expect(lit[0]).toMatch(/yā\s+ayyuhā/);
    expect(lit.join(' ').replace(/\s+/g, ' ').trim()).toBe(t.join('').replace(/\s+/g, ' ').trim());
  });

  it('ranges are ordered, inside the text, and cover the whole transliteration without overlap', () => {
    for (let n = 1; n <= 114; n++) {
      const data = surah(n);
      for (const id of Object.keys(data)) {
        const v = data[Number(id)];
        const len = translit(v).length;
        let prev = 0;
        for (let i = 0; i < v.tm!.length; i += 2) {
          expect(v.tm![i]).toBeGreaterThanOrEqual(prev);
          expect(v.tm![i + 1]).toBeGreaterThanOrEqual(v.tm![i]);
          prev = v.tm![i + 1];
        }
        expect(prev).toBeLessThanOrEqual(len);
      }
    }
  }, 60_000); // walks every verse of the Quran; slow machines need more than the 5 s default
});

describe('exact word timings', () => {
  const reciters = ['alafasy', 'minshawi', 'husary', 'abdulbasit', 'shuraym', 'rifai'];

  it.each(reciters)('%s: timings describe the same words the reader shows for (almost) every ayah', (reciter) => {
    let ok = 0;
    let total = 0;
    for (let n = 1; n <= 114; n++) {
      const data = surah(n);
      const t = timings(reciter, n);
      for (const id of Object.keys(data)) {
        total++;
        if (segmentsMatch(t[id], wordsOf(data[Number(id)]).length, 0)) ok++;
      }
    }
    // The few that differ fall back to the estimate; make sure that stays a rounding error.
    expect(ok / total).toBeGreaterThan(0.995);
  });

  it('replaying a recitation lights every word once, in order, and never drops out mid-verse', () => {
    for (const [n, id] of [[1, 1], [2, 255], [2, 75], [36, 1], [112, 1], [18, 10], [55, 13]] as const) {
      const v = surah(n)[id];
      const words = wordsOf(v).length;
      const segs = timings('alafasy', n)[id];
      if (!segmentsMatch(segs, words, 0)) continue; // e.g. disjoined letters fall back by design
      const end = Math.max(...segs.map((s) => s[3]));
      const seen: number[] = [];
      let last = -1;
      for (let ms = 0; ms <= end + 200; ms += 10) {
        const i = activeSegmentWordIndex(segs, ms / 1000, words);
        if (ms >= segs[0][2]) expect(i, `${n}:${id} at ${ms}ms`).toBeGreaterThanOrEqual(0); // no gaps once speech starts
        expect(i, `${n}:${id} at ${ms}ms goes backwards`).toBeGreaterThanOrEqual(last);
        if (i !== last && i >= 0) seen.push(i);
        last = Math.max(last, i);
      }
      expect(seen).toEqual(Array.from({ length: words }, (_, k) => k));
    }
  });

  it('lights nothing before the first word and holds the last word to the end', () => {
    const segs = timings('alafasy', 1)['1'];
    expect(activeSegmentWordIndex(segs, 0, 4)).toBe(-1);
    expect(activeSegmentWordIndex(segs, 99, 4)).toBe(3);
  });

  it('rejects timings that belong to a different recording', () => {
    const segs = timings('alafasy', 1)['1'];
    expect(segmentsMatch(segs, 4, 6.0)).toBe(true); // 1:1 audio is about 6 s long
    expect(segmentsMatch(segs, 4, 60)).toBe(false); // far too long: wrong take
    expect(segmentsMatch(segs, 5, 6.0)).toBe(false); // different word count
  });
});

describe('highlight timing precision', () => {
  it('runs the highlight a little ahead of the audio clock, scaled by speed', async () => {
    const { highlightTime, DEFAULT_HIGHLIGHT_LEAD_MS } = await import('@/components/reader/readerText');
    expect(DEFAULT_HIGHLIGHT_LEAD_MS).toBe(60);
    expect(highlightTime(1, 60)).toBeCloseTo(1.06, 5);
    expect(highlightTime(1, 200, 2)).toBeCloseTo(1.4, 5); // 200 ms of real time covers 400 ms of recording at 2x
    expect(highlightTime(1, -200, 0.5)).toBeCloseTo(0.9, 5);
    expect(highlightTime(0.05, -200)).toBe(0); // never before the start
  });

  it('places the estimate at the same word at every playback speed', async () => {
    const { recitationFraction, DEFAULT_TIMING } = await import('@/components/reader/readerText');
    const at = (speed: number) => recitationFraction(3, 8, DEFAULT_TIMING, speed);
    expect(at(0.5)).toBeCloseTo(at(1), 10);
    expect(at(2)).toBeCloseTo(at(1), 10);
  });

  it('picks the exact-timed word at a given recording position', async () => {
    const { activeSegmentWordIndex, highlightTime } = await import('@/components/reader/readerText');
    const segs = [[0, 1, 0, 500], [1, 2, 500, 900], [2, 3, 900, 1400]]; // [first word (from 0), end word, start ms, end ms]
    expect(activeSegmentWordIndex(segs, highlightTime(0.45, 0), 3)).toBe(0);
    expect(activeSegmentWordIndex(segs, highlightTime(0.45, 60), 3)).toBe(1); // the look-ahead lights word 2 on time
  });
});
