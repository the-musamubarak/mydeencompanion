// Quran Service - Uses bundled data for offline access
// All 114 surahs are available without internet connection
// Only audio requires internet

// Surah metadata is a small static file (loaded eagerly for lists); the full verse text
// is a ~2MB JSON that is loaded on demand so it stays out of the initial bundle.
import surahMeta from '@/data/surahMeta.json';

export interface QuranVerse {
  id: number;
  text: string;
  translation: string;
  transliteration?: string;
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

let allSurahsPromise: Promise<QuranChapter[]> | null = null;

function loadAllSurahs(): Promise<QuranChapter[]> {
  if (!allSurahsPromise) {
    allSurahsPromise = import('quran-json/dist/quran_en.json')
      .then((m) => (m.default ?? m) as unknown as QuranChapter[])
      .catch((err) => {
        allSurahsPromise = null; // allow retry
        throw err;
      });
  }
  return allSurahsPromise;
}

// Get surah from bundled data - works completely offline
export async function fetchSurah(surahNumber: number): Promise<QuranChapter> {
  const all = await loadAllSurahs();
  const surah = all.find(s => s.id === surahNumber);

  if (!surah) {
    throw new Error(`Surah ${surahNumber} not found`);
  }

  return surah;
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
    id: 'ajmi', 
    name: 'Ahmed Al-Ajmi', 
    arabicName: 'أحمد العجمي',
    folder: 'ahmed_ibn_ali_al_ajamy_128kbps'
  },
  { 
    id: 'ghamdi', 
    name: 'Saad Al-Ghamdi', 
    arabicName: 'سعد الغامدي',
    folder: 'Ghamadi_40kbps'
  },
  { 
    id: 'rifai', 
    name: 'Hani Ar-Rifai', 
    arabicName: 'هاني الرفاعي',
    folder: 'Hani_Rifai_192kbps'
  },
  { 
    id: 'banna', 
    name: 'Mahmoud Ali Al-Banna', 
    arabicName: 'محمود علي البنا',
    folder: 'mahmoud_ali_al_banna_32kbps'
  },
];

// Get audio URL for a specific ayah
// Format: surahNumber padded to 3 digits + ayahNumber padded to 3 digits
export function getAudioUrl(surahNumber: number, ayahNumber: number, reciterId: string): string {
  const reciter = reciters.find(r => r.id === reciterId) || reciters[0];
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
