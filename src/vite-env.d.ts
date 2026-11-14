/// <reference types="vite/client" />

// Declare JSON module for quran-json package
declare module 'quran-json/dist/quran_en.json' {
  interface QuranVerse {
    id: number;
    text: string;
    translation: string;
  }
  
  interface QuranChapter {
    id: number;
    name: string;
    transliteration: string;
    translation: string;
    type: 'meccan' | 'medinan';
    total_verses: number;
    verses: QuranVerse[];
  }
  
  const value: QuranChapter[];
  export default value;
}
