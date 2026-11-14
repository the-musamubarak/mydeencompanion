// Juz (Para) data - 30 parts of the Quran
// Each Juz contains the starting Surah and Ayah

export interface JuzInfo {
  number: number;
  name: string;
  arabicName: string;
  startSurah: number;
  startAyah: number;
  endSurah: number;
  endAyah: number;
}

export const juzList: JuzInfo[] = [
  { number: 1, name: "Alif Lam Meem", arabicName: "الم", startSurah: 1, startAyah: 1, endSurah: 2, endAyah: 141 },
  { number: 2, name: "Sayaqool", arabicName: "سيقول", startSurah: 2, startAyah: 142, endSurah: 2, endAyah: 252 },
  { number: 3, name: "Tilka ar-Rusul", arabicName: "تلك الرسل", startSurah: 2, startAyah: 253, endSurah: 3, endAyah: 92 },
  { number: 4, name: "Lan Tanaloo", arabicName: "لن تنالوا", startSurah: 3, startAyah: 93, endSurah: 4, endAyah: 23 },
  { number: 5, name: "Wal Muhsanat", arabicName: "والمحصنات", startSurah: 4, startAyah: 24, endSurah: 4, endAyah: 147 },
  { number: 6, name: "La Yuhibb Allah", arabicName: "لا يحب الله", startSurah: 4, startAyah: 148, endSurah: 5, endAyah: 81 },
  { number: 7, name: "Wa Iza Samiu", arabicName: "وإذا سمعوا", startSurah: 5, startAyah: 82, endSurah: 6, endAyah: 110 },
  { number: 8, name: "Wa Lau Annana", arabicName: "ولو أننا", startSurah: 6, startAyah: 111, endSurah: 7, endAyah: 87 },
  { number: 9, name: "Qal al-Mala", arabicName: "قال الملأ", startSurah: 7, startAyah: 88, endSurah: 8, endAyah: 40 },
  { number: 10, name: "Wa A'lamu", arabicName: "واعلموا", startSurah: 8, startAyah: 41, endSurah: 9, endAyah: 92 },
  { number: 11, name: "Ya'tazirun", arabicName: "يعتذرون", startSurah: 9, startAyah: 93, endSurah: 11, endAyah: 5 },
  { number: 12, name: "Wa ma min Dabbah", arabicName: "وما من دابة", startSurah: 11, startAyah: 6, endSurah: 12, endAyah: 52 },
  { number: 13, name: "Wa Ma Ubarriu", arabicName: "وما أبرئ", startSurah: 12, startAyah: 53, endSurah: 14, endAyah: 52 },
  { number: 14, name: "Rubama", arabicName: "ربما", startSurah: 15, startAyah: 1, endSurah: 16, endAyah: 128 },
  { number: 15, name: "Subhana Alladhi", arabicName: "سبحان الذي", startSurah: 17, startAyah: 1, endSurah: 18, endAyah: 74 },
  { number: 16, name: "Qal Alam", arabicName: "قال ألم", startSurah: 18, startAyah: 75, endSurah: 20, endAyah: 135 },
  { number: 17, name: "Iqtaraba", arabicName: "اقترب", startSurah: 21, startAyah: 1, endSurah: 22, endAyah: 78 },
  { number: 18, name: "Qad Aflaha", arabicName: "قد أفلح", startSurah: 23, startAyah: 1, endSurah: 25, endAyah: 20 },
  { number: 19, name: "Wa Qal Alladhina", arabicName: "وقال الذين", startSurah: 25, startAyah: 21, endSurah: 27, endAyah: 55 },
  { number: 20, name: "Amman Khalaqa", arabicName: "أمن خلق", startSurah: 27, startAyah: 56, endSurah: 29, endAyah: 45 },
  { number: 21, name: "Utlu Ma Uhiya", arabicName: "اتل ما أوحي", startSurah: 29, startAyah: 46, endSurah: 33, endAyah: 30 },
  { number: 22, name: "Wa Man Yaqnut", arabicName: "ومن يقنت", startSurah: 33, startAyah: 31, endSurah: 36, endAyah: 27 },
  { number: 23, name: "Wa Mali", arabicName: "وما لي", startSurah: 36, startAyah: 28, endSurah: 39, endAyah: 31 },
  { number: 24, name: "Fa Man Azlam", arabicName: "فمن أظلم", startSurah: 39, startAyah: 32, endSurah: 41, endAyah: 46 },
  { number: 25, name: "Ilayhi Yurad", arabicName: "إليه يرد", startSurah: 41, startAyah: 47, endSurah: 45, endAyah: 37 },
  { number: 26, name: "Ha Meem", arabicName: "حم", startSurah: 46, startAyah: 1, endSurah: 51, endAyah: 30 },
  { number: 27, name: "Qala Fa Ma Khatbukum", arabicName: "قال فما خطبكم", startSurah: 51, startAyah: 31, endSurah: 57, endAyah: 29 },
  { number: 28, name: "Qad Sami Allah", arabicName: "قد سمع الله", startSurah: 58, startAyah: 1, endSurah: 66, endAyah: 12 },
  { number: 29, name: "Tabaarak Alladhi", arabicName: "تبارك الذي", startSurah: 67, startAyah: 1, endSurah: 77, endAyah: 50 },
  { number: 30, name: "Amma", arabicName: "عم", startSurah: 78, startAyah: 1, endSurah: 114, endAyah: 6 },
];

// Get Juz number for a given Surah and Ayah
export function getJuzNumber(surahNumber: number, ayahNumber: number): number {
  for (let i = juzList.length - 1; i >= 0; i--) {
    const juz = juzList[i];
    if (surahNumber > juz.startSurah || 
        (surahNumber === juz.startSurah && ayahNumber >= juz.startAyah)) {
      return juz.number;
    }
  }
  return 1;
}
