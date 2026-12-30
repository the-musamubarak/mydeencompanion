import manifest from '@/data/islamhouse.json';
import { getJson } from '@/services/bundledJson';
import type { ContentLang } from '@/services/translations';

/**
 * Hadith with explanations from HadeethEnc.com, bundled for offline use by scripts/build-islamhouse.py.
 * Their terms match QuranEnc's: text unchanged, source named, and the grade and attribution shown with the hadith.
 */
export const HADITH_COUNTS: Record<ContentLang, number> = manifest.hadith;
/** Shown wherever the text appears, in the words IslamHouse asked for. */
export const HADITH_SOURCE = 'Source: HadeethEnc.com';
const BUCKETS = 64;
/** Favourites hold plain numbers; these ids sit above every id in the older hadith library. */
const FAVOURITE_OFFSET = 10_000_000;
export const toFavouriteId = (id: number) => FAVOURITE_OFFSET + id;
export const fromFavouriteId = (fav: number) => (fav > FAVOURITE_OFFSET ? fav - FAVOURITE_OFFSET : null);

export interface Topic { id: number; title: string; parent: number; count: number }
export interface HadithTitle { id: number; title: string; topics: number[] }
export interface ExplainedHadith {
  id: number;
  /** The language this text is in: English when the hadith is not in the reader's language yet */
  lang: ContentLang;
  arabic: string;
  title: string;
  text: string;
  explanation?: string;
  lessons: string[];
  grade: string;
  source: string;
}
export interface HadithLibrary {
  roots: Topic[];
  topic: (id: number) => Topic | undefined;
  /** Topics directly under this one */
  children: (id: number) => Topic[];
  /** Every hadith in this topic and the topics under it */
  inTopic: (id: number) => HadithTitle[];
  all: HadithTitle[];
  byId: Map<number, HadithTitle>;
}

interface RawIndex { topics: [number, string, number][]; items: [number, string, number[]][] }
interface RawHadith { t: string; g: string; s: string; e?: string; h?: string[]; ar?: string }

const libraries = new Map<ContentLang, Promise<HadithLibrary>>();

export function loadHadithLibrary(lang: ContentLang): Promise<HadithLibrary> {
  let hit = libraries.get(lang);
  if (!hit) {
    hit = getJson<RawIndex>(`hadeethenc/${lang}/index.json`).then(buildLibrary);
    hit.catch(() => libraries.delete(lang));
    libraries.set(lang, hit);
  }
  return hit;
}

function buildLibrary(raw: RawIndex): HadithLibrary {
  const all = raw.items.map(([id, title, topics]) => ({ id, title, topics }));
  const parent = new Map(raw.topics.map(([id, , p]) => [id, p]));
  const members = new Map<number, Set<number>>();
  for (const h of all) {
    for (const t of h.topics) {
      for (let at = t; at; at = parent.get(at) ?? 0) {
        if (!members.has(at)) members.set(at, new Set());
        members.get(at)!.add(h.id);
      }
    }
  }
  const topics = raw.topics
    .map(([id, title, p]) => ({ id, title, parent: p, count: members.get(id)?.size ?? 0 }))
    .filter((t) => t.count > 0);
  const byTopicId = new Map(topics.map((t) => [t.id, t]));
  return {
    roots: topics.filter((t) => !t.parent),
    topic: (id) => byTopicId.get(id),
    children: (id) => topics.filter((t) => t.parent === id),
    inTopic: (id) => all.filter((h) => members.get(id)?.has(h.id)),
    all,
    byId: new Map(all.map((h) => [h.id, h])),
  };
}

/** Search text without accents, so "ola" also finds "ọlá". */
export const foldText = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f‘’ʿʾ']/g, '').replace(/ɓ/gi, 'b').replace(/ɗ/gi, 'd').replace(/ƙ/gi, 'k').replace(/ƴ/gi, 'y').replace(/ŋ/gi, 'n').toLowerCase();

/** One hadith in the reader's language, or in English when it has not been translated yet. */
export async function loadExplainedHadith(id: number, wanted: ContentLang): Promise<ExplainedHadith | null> {
  let lang = wanted;
  let title = (await loadHadithLibrary(lang)).byId.get(id);
  if (!title && lang !== 'en') {
    lang = 'en';
    title = (await loadHadithLibrary(lang)).byId.get(id);
  }
  if (!title) return null;
  const bucket = id % BUCKETS;
  const [entries, arabic] = await Promise.all([
    getJson<Record<number, RawHadith>>(`hadeethenc/${lang}/${bucket}.json`),
    getJson<Record<number, string>>(`hadeethenc/ar/${bucket}.json`),
  ]);
  const h = entries[id];
  return { id, lang, title: title.title, arabic: h.ar ?? arabic[id], text: h.t, explanation: h.e, lessons: h.h ?? [], grade: h.g, source: h.s };
}
