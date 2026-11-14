// Quran API Service - Fetches from AlQuran.cloud API
// All 114 Surahs metadata and verses

export interface QuranVerse {
  number: number;
  numberInSurah: number;
  text: string;
  audio?: string;
  audioSecondary?: string[];
}

export interface QuranSurah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface SurahData {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
  ayahs: {
    number: number;
    numberInSurah: number;
    text: string;
    audio?: string;
  }[];
}

export interface TranslationVerse {
  number: number;
  numberInSurah: number;
  text: string;
}

// Reciters with their identifiers for the API
export const reciters = [
  { 
    id: 'ar.alafasy', 
    name: 'Mishary Rashid Alafasy', 
    arabicName: 'مشاري راشد العفاسي',
    subfolder: 'Alafasy_128kbps'
  },
  { 
    id: 'ar.abdurrahmaansudais', 
    name: 'Abdul Rahman Al-Sudais', 
    arabicName: 'عبد الرحمن السديس',
    subfolder: 'Abdurrahmaan_As-Sudais_192kbps'
  },
  { 
    id: 'ar.abdulbasitmurattal', 
    name: 'Abdul Basit Abdul Samad', 
    arabicName: 'عبد الباسط عبد الصمد',
    subfolder: 'Abdul_Basit_Murattal_192kbps'
  },
  { 
    id: 'ar.maaborali', 
    name: 'Maher Al-Muaiqly', 
    arabicName: 'ماهر المعيقلي',
    subfolder: 'MashadHuraira_128kbps'
  },
  { 
    id: 'ar.minshawimujawwad', 
    name: 'Mohamed Siddiq El-Minshawi', 
    arabicName: 'محمد صديق المنشاوي',
    subfolder: 'Minshawy_Mujawwad_192kbps'
  },
  { 
    id: 'ar.husary', 
    name: 'Mahmoud Khalil Al-Husary', 
    arabicName: 'محمود خليل الحصري',
    subfolder: 'Husary_128kbps'
  },
];

const API_BASE = 'https://api.alquran.cloud/v1';
const AUDIO_BASE = 'https://cdn.islamic.network/quran/audio/128';

// Cache for API responses
const cache: { [key: string]: unknown } = {};

// Get all surahs list
export async function getAllSurahs(): Promise<QuranSurah[]> {
  const cacheKey = 'all-surahs';
  if (cache[cacheKey]) {
    return cache[cacheKey] as QuranSurah[];
  }

  try {
    const response = await fetch(`${API_BASE}/surah`);
    const data = await response.json();
    
    if (data.code === 200 && data.data) {
      cache[cacheKey] = data.data;
      return data.data;
    }
    throw new Error('Failed to fetch surahs');
  } catch (error) {
    console.error('Error fetching surahs:', error);
    throw error;
  }
}

// Get a specific surah with Arabic text
export async function getSurah(surahNumber: number): Promise<SurahData> {
  const cacheKey = `surah-${surahNumber}`;
  if (cache[cacheKey]) {
    return cache[cacheKey] as SurahData;
  }

  try {
    const response = await fetch(`${API_BASE}/surah/${surahNumber}`);
    const data = await response.json();
    
    if (data.code === 200 && data.data) {
      cache[cacheKey] = data.data;
      return data.data;
    }
    throw new Error('Failed to fetch surah');
  } catch (error) {
    console.error('Error fetching surah:', error);
    throw error;
  }
}

// Get surah with translation
export async function getSurahWithTranslation(surahNumber: number, edition: string = 'en.sahih'): Promise<{
  arabic: SurahData;
  translation: SurahData;
}> {
  const cacheKey = `surah-${surahNumber}-${edition}`;
  if (cache[cacheKey]) {
    return cache[cacheKey] as { arabic: SurahData; translation: SurahData };
  }

  try {
    const [arabicResponse, translationResponse] = await Promise.all([
      fetch(`${API_BASE}/surah/${surahNumber}`),
      fetch(`${API_BASE}/surah/${surahNumber}/${edition}`)
    ]);
    
    const [arabicData, translationData] = await Promise.all([
      arabicResponse.json(),
      translationResponse.json()
    ]);
    
    if (arabicData.code === 200 && translationData.code === 200) {
      const result = {
        arabic: arabicData.data,
        translation: translationData.data
      };
      cache[cacheKey] = result;
      return result;
    }
    throw new Error('Failed to fetch surah with translation');
  } catch (error) {
    console.error('Error fetching surah with translation:', error);
    throw error;
  }
}

// Get surah with audio
export async function getSurahWithAudio(surahNumber: number, reciterId: string = 'ar.alafasy'): Promise<SurahData> {
  const cacheKey = `surah-audio-${surahNumber}-${reciterId}`;
  if (cache[cacheKey]) {
    return cache[cacheKey] as SurahData;
  }

  try {
    const response = await fetch(`${API_BASE}/surah/${surahNumber}/${reciterId}`);
    const data = await response.json();
    
    if (data.code === 200 && data.data) {
      cache[cacheKey] = data.data;
      return data.data;
    }
    throw new Error('Failed to fetch surah with audio');
  } catch (error) {
    console.error('Error fetching surah with audio:', error);
    throw error;
  }
}

// Get audio URL for a specific ayah
export function getAyahAudioUrl(ayahNumber: number, reciterId: string = 'ar.alafasy'): string {
  // Use the reciter's subfolder for audio
  const reciter = reciters.find(r => r.id === reciterId);
  const folder = reciter?.subfolder || 'Alafasy_128kbps';
  return `${AUDIO_BASE}/${folder}/${ayahNumber}.mp3`;
}

// Fetch complete surah with Arabic, translation, and audio
export async function getCompleteSurah(surahNumber: number, reciterId: string = 'ar.alafasy'): Promise<{
  info: QuranSurah;
  verses: {
    number: number;
    numberInSurah: number;
    arabic: string;
    translation: string;
    audioUrl: string;
  }[];
}> {
  const cacheKey = `complete-surah-${surahNumber}-${reciterId}`;
  if (cache[cacheKey]) {
    return cache[cacheKey] as {
      info: QuranSurah;
      verses: {
        number: number;
        numberInSurah: number;
        arabic: string;
        translation: string;
        audioUrl: string;
      }[];
    };
  }

  try {
    const [arabicRes, translationRes] = await Promise.all([
      fetch(`${API_BASE}/surah/${surahNumber}`),
      fetch(`${API_BASE}/surah/${surahNumber}/en.sahih`)
    ]);
    
    const [arabicData, translationData] = await Promise.all([
      arabicRes.json(),
      translationRes.json()
    ]);
    
    if (arabicData.code === 200 && translationData.code === 200) {
      const arabicSurah = arabicData.data as SurahData;
      const translationSurah = translationData.data as SurahData;
      
      const verses = arabicSurah.ayahs.map((ayah, index) => ({
        number: ayah.number,
        numberInSurah: ayah.numberInSurah,
        arabic: ayah.text,
        translation: translationSurah.ayahs[index]?.text || '',
        audioUrl: getAyahAudioUrl(ayah.number, reciterId)
      }));
      
      const result = {
        info: {
          number: arabicSurah.number,
          name: arabicSurah.name,
          englishName: arabicSurah.englishName,
          englishNameTranslation: arabicSurah.englishNameTranslation,
          numberOfAyahs: arabicSurah.numberOfAyahs,
          revelationType: arabicSurah.revelationType
        },
        verses
      };
      
      cache[cacheKey] = result;
      return result;
    }
    throw new Error('Failed to fetch complete surah');
  } catch (error) {
    console.error('Error fetching complete surah:', error);
    throw error;
  }
}

// Search in Quran
export async function searchQuran(query: string): Promise<{
  count: number;
  matches: {
    surah: { number: number; name: string; englishName: string };
    numberInSurah: number;
    text: string;
  }[];
}> {
  try {
    const response = await fetch(`${API_BASE}/search/${encodeURIComponent(query)}/all/en`);
    const data = await response.json();
    
    if (data.code === 200 && data.data) {
      return {
        count: data.data.count,
        matches: data.data.matches || []
      };
    }
    return { count: 0, matches: [] };
  } catch (error) {
    console.error('Error searching Quran:', error);
    return { count: 0, matches: [] };
  }
}

// Clear cache (useful when user wants fresh data)
export function clearCache(): void {
  Object.keys(cache).forEach(key => delete cache[key]);
}
