import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { spansToParts, toWords } from '@/components/reader/readerText';
import { TAJWEED_RULES, coreWords, loadAyahWords, loadRootPlaces, wordAtOffset, wordAudioUrl } from '@/services/wordStudy';
import type { SurahExtras } from '@/services/quranDataService';

const root = path.resolve(__dirname, '../..');
const read = (dir: string, n: number) => JSON.parse(fs.readFileSync(path.join(root, 'src/data', dir, String(n).padStart(3, '0') + '.json'), 'utf8'));
const ruleNames = async (s: number, a: number, w: number) => (await loadAyahWords(s, a))[w - 1].rules.map((r) => r.rule.name);

describe('word study data', () => {
  it('has one entry for every word on screen, with valid offsets, in all 114 surahs', () => {
    const problems: string[] = [];
    let words = 0;
    for (let s = 1; s <= 114; s++) {
      const text = read('quran', s) as SurahExtras;
      const study = read('words', s) as Record<string, [string, number[], string, string, string, number[]][]>;
      for (const id of Object.keys(text)) {
        const v = text[Number(id)];
        const core = coreWords(v.a);
        if (core.length !== study[id]?.length || core.length !== toWords(spansToParts(v.a, v.tj)).length) { problems.push(`${s}:${id} count`); continue; }
        core.forEach((w, i) => {
          words++;
          const len = Array.from(w.text).length;
          const [meaning, parts, , , , rules] = study[id][i];
          if (!meaning) problems.push(`${s}:${id}:${i + 1} meaning`);
          if (parts[parts.length - 1] !== len) problems.push(`${s}:${id}:${i + 1} parts`);
          for (let r = 0; r < rules.length; r += 3)
            if (!TAJWEED_RULES[rules[r] % 100] || rules[r + 1] >= rules[r + 2] || rules[r + 2] > len) problems.push(`${s}:${id}:${i + 1} rule`);
        });
      }
    }
    expect(problems).toEqual([]);
    expect(words).toBe(77430);
  }, 30_000); // reads the whole Quran: slow on a busy computer

  it('gives the right meaning, grammar and root', async () => {
    const [w] = await loadAyahWords(79, 21);
    expect(w.meaning).toBe('But he denied');
    expect(w.root).toBe('كذب');
    expect(w.parts.map((p) => p.tag.label)).toEqual(['Linking word', 'Verb']);
    expect(w.form).toBe('Past tense, “he or it”');
    const cattle = (await loadAyahWords(79, 33))[2];
    expect(cattle.meaning).toBe('and for your cattle');
    expect(cattle.parts.map((p) => p.tag.label)).toEqual(['Linking word', 'Preposition', 'Noun', 'Pronoun']);
  });

  it('teaches the right madd length', async () => {
    expect(await ruleNames(1, 7, 9)).toContain('Necessary madd'); // ٱلضَّآلِّينَ
    expect(await ruleNames(2, 4, 3)).toContain('Separate madd'); // بِمَآ أُنزِلَ
    expect(await ruleNames(2, 5, 1)).toContain('Joined madd'); // أُو۟لَٰٓئِكَ
    expect(await ruleNames(2, 21, 1)).toContain('Separate madd'); // يَٰٓأَيُّهَا
    expect(await ruleNames(2, 11, 8)).toContain('Separate madd'); // قَالُوٓا۟ إِنَّمَا
    expect(await ruleNames(2, 1, 1)).toEqual(['Opening letters']);
    expect(await ruleNames(79, 24, 1)).toEqual(['Heavy letter', 'Natural madd']);
  });

  it('finds every place a root is used', async () => {
    const places = await loadRootPlaces('كذب');
    expect(places).toHaveLength(282);
    expect(places).toContainEqual({ surah: 79, ayah: 21, word: 1 });
  });

  it('maps text positions and recordings to words', async () => {
    const words = coreWords('۞ إِنَّ ٱللَّهَ ۖ لَا');
    expect(words).toHaveLength(3);
    expect(wordAtOffset(words, 0)).toBe(0); // the ۞ sign belongs to the first word
    expect(wordAtOffset(words, words[1].start)).toBe(1);
    expect(wordAtOffset(words, words[1].end + 1)).toBe(1); // a pause mark belongs to the word before
    expect(wordAudioUrl(79, 21, 1)).toBe('https://audio.qurancdn.com/wbw/079_021_001.mp3');
    expect((await loadAyahWords(37, 130)).map((w) => w.audio)).toEqual([1, 2, 3, 3]);
  });
});
