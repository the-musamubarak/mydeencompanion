import { getJson } from '@/services/bundledJson';

/**
 * Loaders for the bundled Hadith library (public/hadith, built by scripts/build-hadith.mjs) and the Hisn al-Muslim
 * duas (public/duas/hisn.json, built by scripts/build-hisn.mjs). Everything ships inside the app and works offline.
 */
// ---------------------------------------------------------------------------------------------- hadith
export type HadithCollection = 'bukhari' | 'muslim' | 'nawawi' | 'qudsi';

export interface LibraryHadith {
  id: number;
  ar: string;
  en: string;
  /** Narrator, when the source names one separately */
  who: string;
  col: HadithCollection;
  /** Ready-to-show citation, e.g. "Sahih al-Bukhari 1" or "Sahih Muslim, Book of Faith" */
  ref: string;
  book: string;
  featured?: boolean;
}

export interface HadithSetInfo { id: string; name: string; ar: string; count: number }
export interface HadithIndex { topics: HadithSetInfo[]; collections: HadithSetInfo[] }
export type EssentialRefs = Record<number, { col: HadithCollection; ref: string }[]>;

export const getHadithIndex = () => getJson<HadithIndex>('hadith/index.json');
export const getHadithSet = (id: string) => getJson<LibraryHadith[]>(`hadith/${id}.json`);
export const getEssentialRefs = () => getJson<EssentialRefs>('hadith/essential-refs.json').catch(() => ({} as EssentialRefs));

/** Every library hadith (used by Favourites to resolve saved ids). */
export async function getAllLibraryHadith(): Promise<LibraryHadith[]> {
  const index = await getHadithIndex();
  const sets = await Promise.all([...index.topics, ...index.collections].map((s) => getHadithSet(s.id).catch(() => [] as LibraryHadith[])));
  return sets.flat();
}

// ------------------------------------------------------------------------------------------------ duas
export interface DuaItem {
  ar: string;
  en: string;
  tr?: string;
  /** A short instruction that comes with the dua, e.g. "Recite Ayat al-Kursi" */
  note?: string;
  repeat: number;
}
export interface DuaChapter { id: number; title: string; items: DuaItem[] }
export interface DuaGroup { id: string; name: string; ar: string; chapters: DuaChapter[] }
export interface HisnLibrary { source: string; groups: DuaGroup[] }

export const getHisn = () => getJson<HisnLibrary>('duas/hisn.json');

// ----------------------------------------------------------------------------------------------- share
export async function shareOrCopy(text: string, title: string): Promise<'shared' | 'copied' | 'failed'> {
  const { shareText } = await import('@/services/shareImage');
  const r = await shareText(text, title);
  return r === 'shared' || r === 'copied' ? r : 'failed';
}
