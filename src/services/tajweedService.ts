/**
 * Tajweed-annotated Uthmani text from the Quran.com API (v4).
 * Fetched once per surah and cached in localStorage so it works offline afterwards.
 */
export interface TajweedSegment {
  text: string;
  rule?: string;
}

const CACHE_PREFIX = 'tajweed-v1-';
const memory = new Map<number, Record<number, string>>();

/** Parse `<tajweed class=x>..</tajweed>` markup into plain segments (no HTML injection). */
export function parseTajweed(markup: string): TajweedSegment[] {
  const cleaned = markup.replace(/<span class=end>.*?<\/span>/g, '').trim();
  const out: TajweedSegment[] = [];
  const re = /<tajweed class=([a-z_]+)>(.*?)<\/tajweed>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(cleaned))) {
    if (m.index > last) out.push({ text: cleaned.slice(last, m.index) });
    out.push({ text: m[2], rule: m[1] });
    last = m.index + m[0].length;
  }
  if (last < cleaned.length) out.push({ text: cleaned.slice(last) });
  return out;
}

export async function fetchTajweed(surah: number): Promise<Record<number, string>> {
  const cached = memory.get(surah);
  if (cached) return cached;
  try {
    const stored = localStorage.getItem(CACHE_PREFIX + surah);
    if (stored) {
      const parsed = JSON.parse(stored) as Record<number, string>;
      memory.set(surah, parsed);
      return parsed;
    }
  } catch {
    /* ignore corrupt cache */
  }
  const res = await fetch(`https://api.quran.com/api/v4/quran/verses/uthmani_tajweed?chapter_number=${surah}`);
  if (!res.ok) throw new Error(`Tajweed request failed (${res.status})`);
  const data = (await res.json()) as { verses: { verse_key: string; text_uthmani_tajweed: string }[] };
  const map: Record<number, string> = {};
  for (const v of data.verses) map[Number(v.verse_key.split(':')[1])] = v.text_uthmani_tajweed;
  memory.set(surah, map);
  try {
    localStorage.setItem(CACHE_PREFIX + surah, JSON.stringify(map));
  } catch {
    /* storage full: keep in-memory only */
  }
  return map;
}

export const TAJWEED_LEGEND: { cls: string; label: string }[] = [
  { cls: 'tj-madd', label: 'Madd (elongation)' },
  { cls: 'tj-ghunnah', label: 'Ghunnah / Ikhfa' },
  { cls: 'tj-idgham', label: 'Idgham' },
  { cls: 'tj-iqlab', label: 'Iqlab' },
  { cls: 'tj-qalqalah', label: 'Qalqalah' },
  { cls: 'tj-silent', label: 'Silent letters' },
];
