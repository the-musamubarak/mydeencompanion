import manifest from '@/data/islamhouse.json';
import { getJson } from '@/services/bundledJson';
import { loadSurahExtras } from '@/services/quranDataService';

/**
 * Translations of the Quran's meanings, all bundled so they work offline. Every one but Pickthall comes from
 * QuranEnc.com (scripts/build-islamhouse.py). Their terms: never change the text, name the source, show the version.
 */
export type ContentLang = 'en' | 'ha' | 'yo' | 'ff' | 'fr';

export interface TranslationInfo {
  id: string;
  lang: ContentLang;
  /** The language in English, then as its readers write it */
  language: string;
  native: string;
  translator: string;
  /** Set for QuranEnc translations: the name they publish it under, and its version */
  title?: string;
  version?: string;
}

export const LANGUAGES: Record<ContentLang, { language: string; native: string }> = {
  en: { language: 'English', native: 'English' },
  ha: { language: 'Hausa', native: 'Hausa' },
  yo: { language: 'Yoruba', native: 'Yorùbá' },
  ff: { language: 'Fulani', native: 'Fulfulde' },
  fr: { language: 'French', native: 'Français' },
};

const versions = manifest.translations;
export const TRANSLATIONS: TranslationInfo[] = [
  { id: 'english_saheeh', lang: 'en', ...LANGUAGES.en, translator: 'Saheeh International', ...versions.english_saheeh },
  { id: 'hausa_gummi', lang: 'ha', ...LANGUAGES.ha, translator: 'Abubakar Mahmoud Gumi', ...versions.hausa_gummi },
  { id: 'yoruba_mikail', lang: 'yo', ...LANGUAGES.yo, translator: 'Abu Rahimah Mikael Aikoyini', ...versions.yoruba_mikail },
  { id: 'fulani_rwwad', lang: 'ff', ...LANGUAGES.ff, translator: 'Rowwad Translation Center', ...versions.fulani_rwwad },
  { id: 'french_rashid', lang: 'fr', ...LANGUAGES.fr, translator: 'Rachid Maach', ...versions.french_rashid },
  { id: 'pickthall', lang: 'en', ...LANGUAGES.en, translator: 'Pickthall, 1930 (older English)' },
];

/** Translation by id; anything unknown, or never chosen, is the first one. */
export const getTranslation = (id?: string): TranslationInfo => TRANSLATIONS.find((t) => t.id === id) ?? TRANSLATIONS[0];

/**
 * The source line, shown wherever the text appears. IslamHouse's permission asks for the translation's name, its
 * version and "Source: QuranEnc.com" beside a verse.
 */
export const translationCredit = (t: TranslationInfo) =>
  t.version ? `${t.title}, version ${t.version}. Source: QuranEnc.com` : 'English translation by Marmaduke Pickthall, 1930';

export interface VerseTranslation {
  /** The translator's text, with note marks such as [1] */
  text: string;
  notes?: string;
}

/** The translation of a whole surah; index 0 is ayah 1. */
export async function loadTranslation(id: string, surah: number): Promise<VerseTranslation[]> {
  if (id === 'pickthall') {
    const data = await loadSurahExtras(surah);
    return Object.keys(data).map(Number).sort((a, b) => a - b).map((n) => ({ text: data[n].en }));
  }
  const rows = await getJson<[string, string?][]>(`translations/${id}/${surah}.json`);
  return rows.map(([text, notes]) => ({ text, notes }));
}

const MARK = /\[\d+\]/g;
/** The text without its note marks, for places that cannot show the notes (QuranEnc offers the same form). */
export const withoutMarks = (text: string) => text.replace(MARK, '');

/** Splits a text into words and note marks, so the marks can be drawn small. */
export function splitMarks(text: string): { text: string; mark: boolean }[] {
  const parts: { text: string; mark: boolean }[] = [];
  let at = 0;
  for (const m of text.matchAll(MARK)) {
    if (m.index! > at) parts.push({ text: text.slice(at, m.index), mark: false });
    parts.push({ text: m[0].slice(1, -1), mark: true });
    at = m.index! + m[0].length;
  }
  if (at < text.length) parts.push({ text: text.slice(at), mark: false });
  return parts;
}

/** Poppins has no Hausa, Fulani or Yoruba letters (ɗ, ŋ, ẹ́), so those use one font that draws all of them. */
export const langClass = (lang: ContentLang) => (lang === 'ha' || lang === 'yo' || lang === 'ff' ? 'font-african' : undefined);
