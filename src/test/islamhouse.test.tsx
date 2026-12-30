import { beforeAll, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import fs from 'node:fs';
import path from 'node:path';
import surahMeta from '@/data/surahMeta.json';
import { TRANSLATIONS, getTranslation, loadTranslation, splitMarks, translationCredit, withoutMarks } from '@/services/translations';
import { HADITH_COUNTS, foldText, fromFavouriteId, loadExplainedHadith, loadHadithLibrary, toFavouriteId } from '@/services/hadeethenc';
import { TranslationText } from '@/components/reader/TranslationText';
import { HadithPage } from '@/components/HadithPage';
import { defaultSettings } from '@/hooks/useLocalStorage';

const pub = path.resolve(__dirname, '../../public');
const read = (p: string) => JSON.parse(fs.readFileSync(path.join(pub, p), 'utf8'));
const langs = Object.keys(HADITH_COUNTS) as (keyof typeof HADITH_COUNTS)[];

beforeAll(() => {
  vi.stubGlobal('fetch', async (url: string) => {
    const file = path.join(pub, String(url).replace(/^\/+/, ''));
    if (!fs.existsSync(file)) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(file, 'utf8')) };
  });
});

describe('Quran translations', () => {
  it('every translation has every ayah of every surah, and every note mark has its note', () => {
    for (const t of TRANSLATIONS.filter((x) => x.version)) {
      for (const s of surahMeta) {
        const rows = read(`translations/${t.id}/${s.id}.json`) as [string, string?][];
        expect(rows.length, `${t.id} ${s.id}`).toBe(s.total_verses);
        rows.forEach(([text, notes], i) => {
          if (!withoutMarks(text).trim()) throw new Error(`${t.id} ${s.id}:${i + 1} is empty`);
          if (/\[\d+\]/.test(text) && !notes) throw new Error(`${t.id} ${s.id}:${i + 1} has a mark but no note`);
        });
      }
    }
  });

  it('defaults to modern English, survives an unknown id, and names source and version', async () => {
    expect(getTranslation().id).toBe('english_saheeh');
    expect(getTranslation('gone').id).toBe('english_saheeh');
    expect(translationCredit(getTranslation('hausa_gummi'))).toMatch(/^Hausa Translation - Abu Bakr Jumi, version \d+\.\d+\.\d+\. Source: QuranEnc\.com$/);
    expect((await loadTranslation('hausa_gummi', 1))[0].text).toBe('Da sũnan Allah, Mai rahama, Mai jin ƙai.');
    expect((await loadTranslation('english_saheeh', 2))[2].text).toMatch(/^Who believe in the unseen/); // no repeated "(3)"
    expect((await loadTranslation('pickthall', 2)).length).toBe(286);
  });

  it('draws marks small, folds notes away, and drops marks from shared text', () => {
    const text = 'establish prayer,[9] and spend[10]';
    expect(splitMarks(text).filter((p) => p.mark).map((p) => p.text)).toEqual(['9', '10']);
    expect(withoutMarks(text)).toBe('establish prayer, and spend');
    const html = renderToString(<TranslationText verseId={3} text={text} notes="[9] At its proper times" lang="en" />);
    expect(html).toContain('<sup');
    expect(html).toContain('Notes');
    expect(html).not.toContain('At its proper times');
    expect(renderToString(<TranslationText verseId={3} text="plain" lang="ha" />)).not.toContain('Notes');
  });
});

describe('explained hadith', () => {
  it('counts match, and every hadith has its text, grade, source and Arabic', () => {
    for (const lang of langs) {
      const index = read(`hadeethenc/${lang}/index.json`);
      expect(index.items.length).toBe(HADITH_COUNTS[lang]);
      const entries = Object.assign({}, ...Array.from({ length: 64 }, (_, b) => (fs.existsSync(path.join(pub, `hadeethenc/${lang}/${b}.json`)) ? read(`hadeethenc/${lang}/${b}.json`) : {})));
      const arabic = Object.assign({}, ...Array.from({ length: 64 }, (_, b) => read(`hadeethenc/ar/${b}.json`)));
      for (const [id, title] of index.items) {
        const h = entries[id];
        if (!(title && h?.t && h.g && h.s && (h.ar ?? arabic[id]))) throw new Error(`${lang} ${id} is incomplete`);
      }
    }
  });

  it('topics hold the hadith of the topics inside them, and every hadith can be reached', async () => {
    for (const lang of langs) {
      const lib = await loadHadithLibrary(lang);
      expect(lib.roots.length).toBe(7);
      const reached = new Set(lib.roots.flatMap((r) => lib.inTopic(r.id).map((h) => h.id)));
      expect(reached.size, lang).toBe(HADITH_COUNTS[lang]);
      for (const r of lib.roots) expect(lib.inTopic(r.id).length).toBe(r.count);
    }
  });

  it('falls back to English, and says so, when a hadith is not translated', async () => {
    const [en, yo] = [await loadHadithLibrary('en'), await loadHadithLibrary('yo')];
    const missing = en.all.find((h) => !yo.byId.has(h.id))!;
    expect((await loadExplainedHadith(missing.id, 'yo'))?.lang).toBe('en');
    expect((await loadExplainedHadith(yo.all[0].id, 'yo'))?.lang).toBe('yo');
    expect(await loadExplainedHadith(1, 'yo')).toBeNull();
  });

  it('favourite ids never collide with the older library, and search ignores accents', () => {
    expect(fromFavouriteId(toFavouriteId(1751))).toBe(1751);
    expect(fromFavouriteId(4_000_040)).toBeNull();
    expect(foldText('Ọlọ́run ɗaya ƙwarai')).toBe('olorun daya kwarai');
  });

  it('the hadith page has a tile for every language and marks the reader\'s own', () => {
    const html = renderToString(<MemoryRouter><HadithPage settings={{ ...defaultSettings, translationId: 'hausa_gummi' }} onUpdateSettings={() => {}} /></MemoryRouter>);
    expect(html).toContain('/hadith/explained');
    for (const l of ['English', 'Hausa', 'Yoruba', 'Fulani', 'French']) expect(html).toContain(`Hadith in ${l},`);
    expect(html).toMatch(/aria-label="Hadith in Hausa, 1,753" aria-current="true"/);
    expect(html.match(/aria-current/g)).toHaveLength(1);
  });
});
