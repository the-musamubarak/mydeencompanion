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

// Reciters configuration with everyayah.com URLs (reliable CDN)
export const reciters = [
  { 
    id: 'alafasy', 
    name: 'Mishary Rashid Alafasy', 
    arabicName: 'مشاري راشد العفاسي',
    folder: 'Alafasy_128kbps'
  },
  { 
    id: 'sudais', 
    name: 'Abdul Rahman Al-Sudais', 
    arabicName: 'عبد الرحمن السديس',
    folder: 'Abdurrahmaan_As-Sudais_192kbps'
  },
  { 
    id: 'minshawi', 
    name: 'Mohamed Siddiq El-Minshawi', 
    arabicName: 'محمد صديق المنشاوي',
    folder: 'Minshawy_Mujawwad_192kbps'
  },
  { 
    id: 'husary', 
    name: 'Mahmoud Khalil Al-Husary', 
    arabicName: 'محمود خليل الحصري',
    folder: 'Husary_128kbps'
  },
  { 
    id: 'abdulbasit', 
    name: 'Abdul Basit Abdul Samad', 
    arabicName: 'عبد الباسط عبد الصمد',
    folder: 'Abdul_Basit_Murattal_192kbps'
  },
  { 
    id: 'shuraym', 
    name: 'Saud Al-Shuraym', 
    arabicName: 'سعود الشريم',
    folder: 'Saood_ash-Shuraym_128kbps'
  },
  { 
    id: 'rifai', 
    name: 'Hani Ar-Rifai', 
    arabicName: 'هاني الرفاعي',
    folder: 'Hani_Rifai_192kbps'
  },
];

// Quran.com recitation IDs with public word-level audio segments.
export const quranRecitationIds: Record<string, number> = {
  alafasy: 7,
  sudais: 3,
  minshawi: 8,
  husary: 6,
  abdulbasit: 2,
  shuraym: 10,
  rifai: 5,
};

// Get audio URL for a specific ayah
// Format: surahNumber padded to 3 digits + ayahNumber padded to 3 digits
export function getAudioUrl(surahNumber: number, ayahNumber: number, reciterId: string): string {
  const reciter = reciters.find(r => r.id === reciterId) || reciters[0];
  const surahPadded = surahNumber.toString().padStart(3, '0');
  const ayahPadded = ayahNumber.toString().padStart(3, '0');
  const recitationId = quranRecitationIds[reciter.id];
  if (recitationId) {
    const quranAudioFolder: Record<number, string> = {
      1: 'AbdulBaset/Mujawwad',
      2: 'AbdulBaset/Murattal',
      3: 'Sudais',
      5: 'Hani_Rifai',
      6: 'Husary',
      7: 'Alafasy',
      8: 'Minshawy_Mujawwad',
      10: 'Shuraym',
    };
    const folder = quranAudioFolder[recitationId];
    if (folder) return `https://verses.quran.com/${folder}/mp3/${surahPadded}${ayahPadded}.mp3`;
  }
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
