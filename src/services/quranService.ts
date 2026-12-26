// Quran Service - Uses bundled data for offline access
// All 114 surahs are available without internet connection
// Only audio requires internet

// Surah metadata is a small static file (loaded eagerly for lists). Verse text, translation, tajweed and
// transliteration come from per-surah files built by scripts/build-quran-data.mjs, loaded on demand.
import surahMeta from '@/data/surahMeta.json';
import { loadSurahExtras } from '@/services/quranDataService';

export interface QuranVerse {
  id: number;
  text: string;
  translation: string;
}

export interface QuranChapter {
  id: number;
  name: string;
  transliteration: string;
  translation: string;
  type: 'meccan' | 'medinan';
  total_verses: number;
  verses: QuranVerse[];
}

// Get surah from bundled data - works completely offline
export async function fetchSurah(surahNumber: number): Promise<QuranChapter> {
  const meta = surahMeta.find((s) => s.id === surahNumber);
  if (!meta) throw new Error(`Surah ${surahNumber} not found`);
  const data = await loadSurahExtras(surahNumber);
  const verses = Object.keys(data)
    .map(Number)
    .sort((x, y) => x - y)
    .map((id) => ({ id, text: data[id].a, translation: data[id].en }));
  return { ...meta, type: meta.type as 'meccan' | 'medinan', verses };
}

// Reciters. Every recitation streams from EveryAyah (one file per ayah). Each `folder` is the exact recording the
// word timings in public/timings were measured on (see public/timings/index.json), so the follow-along highlight
// lines up. Husary and Abdul Basit therefore use the 64 kbps files: the higher-bitrate encodes differ in length by
// about 0.1 s, which would shift every highlighted word.
export const reciters = [
  {
    id: 'alafasy',
    name: 'Mishary Rashid Alafasy',
    arabicName: 'مشاري راشد العفاسي',
    folder: 'Alafasy_128kbps',
  },
  {
    id: 'sudais',
    name: 'Abdul Rahman Al-Sudais',
    arabicName: 'عبد الرحمن السديس',
    folder: 'Abdurrahmaan_As-Sudais_192kbps',
  },
  {
    id: 'minshawi',
    name: 'Mohamed Siddiq El-Minshawi',
    arabicName: 'محمد صديق المنشاوي',
    folder: 'Minshawy_Mujawwad_192kbps',
  },
  {
    id: 'husary',
    name: 'Mahmoud Khalil Al-Husary',
    arabicName: 'محمود خليل الحصري',
    folder: 'Husary_64kbps',
  },
  {
    id: 'abdulbasit',
    name: 'Abdul Basit Abdul Samad',
    arabicName: 'عبد الباسط عبد الصمد',
    folder: 'Abdul_Basit_Murattal_64kbps',
  },
  {
    id: 'shuraym',
    name: 'Saud Al-Shuraym',
    arabicName: 'سعود الشريم',
    folder: 'Saood_ash-Shuraym_128kbps',
  },
  {
    id: 'rifai',
    name: 'Hani Ar-Rifai',
    arabicName: 'هاني الرفاعي',
    folder: 'Hani_Rifai_192kbps',
  },
];

/** Reciter by id; unknown ids (including the old 'ar.alafasy') fall back to Alafasy. */
export function getReciter(reciterId: string) {
  return reciters.find((r) => r.id === reciterId) ?? reciters[0];
}

// Streaming URL for one ayah: <folder>/<surah 3 digits><ayah 3 digits>.mp3
export function getAudioUrl(surahNumber: number, ayahNumber: number, reciterId: string): string {
  const reciter = getReciter(reciterId);
  const surahPadded = surahNumber.toString().padStart(3, '0');
  const ayahPadded = ayahNumber.toString().padStart(3, '0');
  return `https://everyayah.com/data/${reciter.folder}/${surahPadded}${ayahPadded}.mp3`;
}

// Surah metadata for listing
export interface SurahMeta {
  id: number;
  name: string;
  arabicName: string;
  englishName: string;
  versesCount: number;
  revelationType: 'Meccan' | 'Medinan';
}

// Generate surah list from bundled data
export const surahList: SurahMeta[] = surahMeta.map(surah => ({
  id: surah.id,
  name: surah.transliteration,
  arabicName: surah.name,
  englishName: surah.translation,
  versesCount: surah.total_verses,
  revelationType: surah.type === 'meccan' ? 'Meccan' : 'Medinan'
}));

// Get surah metadata
export function getSurahMeta(surahNumber: number): SurahMeta | undefined {
  return surahList.find(s => s.id === surahNumber);
}
