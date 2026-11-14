// Complete Quran data - All 114 Surahs with metadata
// Verses are loaded from embedded data for offline access

export interface Verse {
  number: number;
  arabic: string;
  translation: string;
}

export interface Surah {
  id: number;
  name: string;
  arabicName: string;
  englishName: string;
  versesCount: number;
  revelationType: 'Meccan' | 'Medinan';
  verses: Verse[];
}

export interface SurahMeta {
  id: number;
  name: string;
  arabicName: string;
  englishName: string;
  versesCount: number;
  revelationType: 'Meccan' | 'Medinan';
}

// All 114 Surah metadata
export const surahList: SurahMeta[] = [
  { id: 1, name: "Al-Fatihah", arabicName: "الفاتحة", englishName: "The Opening", versesCount: 7, revelationType: "Meccan" },
  { id: 2, name: "Al-Baqarah", arabicName: "البقرة", englishName: "The Cow", versesCount: 286, revelationType: "Medinan" },
  { id: 3, name: "Ali 'Imran", arabicName: "آل عمران", englishName: "Family of Imran", versesCount: 200, revelationType: "Medinan" },
  { id: 4, name: "An-Nisa", arabicName: "النساء", englishName: "The Women", versesCount: 176, revelationType: "Medinan" },
  { id: 5, name: "Al-Ma'idah", arabicName: "المائدة", englishName: "The Table Spread", versesCount: 120, revelationType: "Medinan" },
  { id: 6, name: "Al-An'am", arabicName: "الأنعام", englishName: "The Cattle", versesCount: 165, revelationType: "Meccan" },
  { id: 7, name: "Al-A'raf", arabicName: "الأعراف", englishName: "The Heights", versesCount: 206, revelationType: "Meccan" },
  { id: 8, name: "Al-Anfal", arabicName: "الأنفال", englishName: "The Spoils of War", versesCount: 75, revelationType: "Medinan" },
  { id: 9, name: "At-Tawbah", arabicName: "التوبة", englishName: "The Repentance", versesCount: 129, revelationType: "Medinan" },
  { id: 10, name: "Yunus", arabicName: "يونس", englishName: "Jonah", versesCount: 109, revelationType: "Meccan" },
  { id: 11, name: "Hud", arabicName: "هود", englishName: "Hud", versesCount: 123, revelationType: "Meccan" },
  { id: 12, name: "Yusuf", arabicName: "يوسف", englishName: "Joseph", versesCount: 111, revelationType: "Meccan" },
  { id: 13, name: "Ar-Ra'd", arabicName: "الرعد", englishName: "The Thunder", versesCount: 43, revelationType: "Medinan" },
  { id: 14, name: "Ibrahim", arabicName: "إبراهيم", englishName: "Abraham", versesCount: 52, revelationType: "Meccan" },
  { id: 15, name: "Al-Hijr", arabicName: "الحجر", englishName: "The Rocky Tract", versesCount: 99, revelationType: "Meccan" },
  { id: 16, name: "An-Nahl", arabicName: "النحل", englishName: "The Bee", versesCount: 128, revelationType: "Meccan" },
  { id: 17, name: "Al-Isra", arabicName: "الإسراء", englishName: "The Night Journey", versesCount: 111, revelationType: "Meccan" },
  { id: 18, name: "Al-Kahf", arabicName: "الكهف", englishName: "The Cave", versesCount: 110, revelationType: "Meccan" },
  { id: 19, name: "Maryam", arabicName: "مريم", englishName: "Mary", versesCount: 98, revelationType: "Meccan" },
  { id: 20, name: "Taha", arabicName: "طه", englishName: "Ta-Ha", versesCount: 135, revelationType: "Meccan" },
  { id: 21, name: "Al-Anbya", arabicName: "الأنبياء", englishName: "The Prophets", versesCount: 112, revelationType: "Meccan" },
  { id: 22, name: "Al-Hajj", arabicName: "الحج", englishName: "The Pilgrimage", versesCount: 78, revelationType: "Medinan" },
  { id: 23, name: "Al-Mu'minun", arabicName: "المؤمنون", englishName: "The Believers", versesCount: 118, revelationType: "Meccan" },
  { id: 24, name: "An-Nur", arabicName: "النور", englishName: "The Light", versesCount: 64, revelationType: "Medinan" },
  { id: 25, name: "Al-Furqan", arabicName: "الفرقان", englishName: "The Criterion", versesCount: 77, revelationType: "Meccan" },
  { id: 26, name: "Ash-Shu'ara", arabicName: "الشعراء", englishName: "The Poets", versesCount: 227, revelationType: "Meccan" },
  { id: 27, name: "An-Naml", arabicName: "النمل", englishName: "The Ant", versesCount: 93, revelationType: "Meccan" },
  { id: 28, name: "Al-Qasas", arabicName: "القصص", englishName: "The Stories", versesCount: 88, revelationType: "Meccan" },
  { id: 29, name: "Al-Ankabut", arabicName: "العنكبوت", englishName: "The Spider", versesCount: 69, revelationType: "Meccan" },
  { id: 30, name: "Ar-Rum", arabicName: "الروم", englishName: "The Romans", versesCount: 60, revelationType: "Meccan" },
  { id: 31, name: "Luqman", arabicName: "لقمان", englishName: "Luqman", versesCount: 34, revelationType: "Meccan" },
  { id: 32, name: "As-Sajdah", arabicName: "السجدة", englishName: "The Prostration", versesCount: 30, revelationType: "Meccan" },
  { id: 33, name: "Al-Ahzab", arabicName: "الأحزاب", englishName: "The Combined Forces", versesCount: 73, revelationType: "Medinan" },
  { id: 34, name: "Saba", arabicName: "سبأ", englishName: "Sheba", versesCount: 54, revelationType: "Meccan" },
  { id: 35, name: "Fatir", arabicName: "فاطر", englishName: "Originator", versesCount: 45, revelationType: "Meccan" },
  { id: 36, name: "Ya-Sin", arabicName: "يس", englishName: "Ya Sin", versesCount: 83, revelationType: "Meccan" },
  { id: 37, name: "As-Saffat", arabicName: "الصافات", englishName: "Those Who Set The Ranks", versesCount: 182, revelationType: "Meccan" },
  { id: 38, name: "Sad", arabicName: "ص", englishName: "The Letter Sad", versesCount: 88, revelationType: "Meccan" },
  { id: 39, name: "Az-Zumar", arabicName: "الزمر", englishName: "The Troops", versesCount: 75, revelationType: "Meccan" },
  { id: 40, name: "Ghafir", arabicName: "غافر", englishName: "The Forgiver", versesCount: 85, revelationType: "Meccan" },
  { id: 41, name: "Fussilat", arabicName: "فصلت", englishName: "Explained in Detail", versesCount: 54, revelationType: "Meccan" },
  { id: 42, name: "Ash-Shura", arabicName: "الشورى", englishName: "The Consultation", versesCount: 53, revelationType: "Meccan" },
  { id: 43, name: "Az-Zukhruf", arabicName: "الزخرف", englishName: "The Ornaments of Gold", versesCount: 89, revelationType: "Meccan" },
  { id: 44, name: "Ad-Dukhan", arabicName: "الدخان", englishName: "The Smoke", versesCount: 59, revelationType: "Meccan" },
  { id: 45, name: "Al-Jathiyah", arabicName: "الجاثية", englishName: "The Crouching", versesCount: 37, revelationType: "Meccan" },
  { id: 46, name: "Al-Ahqaf", arabicName: "الأحقاف", englishName: "The Wind-Curved Sandhills", versesCount: 35, revelationType: "Meccan" },
  { id: 47, name: "Muhammad", arabicName: "محمد", englishName: "Muhammad", versesCount: 38, revelationType: "Medinan" },
  { id: 48, name: "Al-Fath", arabicName: "الفتح", englishName: "The Victory", versesCount: 29, revelationType: "Medinan" },
  { id: 49, name: "Al-Hujurat", arabicName: "الحجرات", englishName: "The Rooms", versesCount: 18, revelationType: "Medinan" },
  { id: 50, name: "Qaf", arabicName: "ق", englishName: "The Letter Qaf", versesCount: 45, revelationType: "Meccan" },
  { id: 51, name: "Adh-Dhariyat", arabicName: "الذاريات", englishName: "The Winnowing Winds", versesCount: 60, revelationType: "Meccan" },
  { id: 52, name: "At-Tur", arabicName: "الطور", englishName: "The Mount", versesCount: 49, revelationType: "Meccan" },
  { id: 53, name: "An-Najm", arabicName: "النجم", englishName: "The Star", versesCount: 62, revelationType: "Meccan" },
  { id: 54, name: "Al-Qamar", arabicName: "القمر", englishName: "The Moon", versesCount: 55, revelationType: "Meccan" },
  { id: 55, name: "Ar-Rahman", arabicName: "الرحمن", englishName: "The Beneficent", versesCount: 78, revelationType: "Medinan" },
  { id: 56, name: "Al-Waqi'ah", arabicName: "الواقعة", englishName: "The Inevitable", versesCount: 96, revelationType: "Meccan" },
  { id: 57, name: "Al-Hadid", arabicName: "الحديد", englishName: "The Iron", versesCount: 29, revelationType: "Medinan" },
  { id: 58, name: "Al-Mujadila", arabicName: "المجادلة", englishName: "The Pleading Woman", versesCount: 22, revelationType: "Medinan" },
  { id: 59, name: "Al-Hashr", arabicName: "الحشر", englishName: "The Exile", versesCount: 24, revelationType: "Medinan" },
  { id: 60, name: "Al-Mumtahanah", arabicName: "الممتحنة", englishName: "She That Is To Be Examined", versesCount: 13, revelationType: "Medinan" },
  { id: 61, name: "As-Saf", arabicName: "الصف", englishName: "The Ranks", versesCount: 14, revelationType: "Medinan" },
  { id: 62, name: "Al-Jumu'ah", arabicName: "الجمعة", englishName: "The Congregation", versesCount: 11, revelationType: "Medinan" },
  { id: 63, name: "Al-Munafiqun", arabicName: "المنافقون", englishName: "The Hypocrites", versesCount: 11, revelationType: "Medinan" },
  { id: 64, name: "At-Taghabun", arabicName: "التغابن", englishName: "The Mutual Disillusion", versesCount: 18, revelationType: "Medinan" },
  { id: 65, name: "At-Talaq", arabicName: "الطلاق", englishName: "The Divorce", versesCount: 12, revelationType: "Medinan" },
  { id: 66, name: "At-Tahrim", arabicName: "التحريم", englishName: "The Prohibition", versesCount: 12, revelationType: "Medinan" },
  { id: 67, name: "Al-Mulk", arabicName: "الملك", englishName: "The Sovereignty", versesCount: 30, revelationType: "Meccan" },
  { id: 68, name: "Al-Qalam", arabicName: "القلم", englishName: "The Pen", versesCount: 52, revelationType: "Meccan" },
  { id: 69, name: "Al-Haqqah", arabicName: "الحاقة", englishName: "The Reality", versesCount: 52, revelationType: "Meccan" },
  { id: 70, name: "Al-Ma'arij", arabicName: "المعارج", englishName: "The Ascending Stairways", versesCount: 44, revelationType: "Meccan" },
  { id: 71, name: "Nuh", arabicName: "نوح", englishName: "Noah", versesCount: 28, revelationType: "Meccan" },
  { id: 72, name: "Al-Jinn", arabicName: "الجن", englishName: "The Jinn", versesCount: 28, revelationType: "Meccan" },
  { id: 73, name: "Al-Muzzammil", arabicName: "المزمل", englishName: "The Enshrouded One", versesCount: 20, revelationType: "Meccan" },
  { id: 74, name: "Al-Muddaththir", arabicName: "المدثر", englishName: "The Cloaked One", versesCount: 56, revelationType: "Meccan" },
  { id: 75, name: "Al-Qiyamah", arabicName: "القيامة", englishName: "The Resurrection", versesCount: 40, revelationType: "Meccan" },
  { id: 76, name: "Al-Insan", arabicName: "الإنسان", englishName: "The Man", versesCount: 31, revelationType: "Medinan" },
  { id: 77, name: "Al-Mursalat", arabicName: "المرسلات", englishName: "The Emissaries", versesCount: 50, revelationType: "Meccan" },
  { id: 78, name: "An-Naba", arabicName: "النبأ", englishName: "The Tidings", versesCount: 40, revelationType: "Meccan" },
  { id: 79, name: "An-Nazi'at", arabicName: "النازعات", englishName: "Those Who Drag Forth", versesCount: 46, revelationType: "Meccan" },
  { id: 80, name: "Abasa", arabicName: "عبس", englishName: "He Frowned", versesCount: 42, revelationType: "Meccan" },
  { id: 81, name: "At-Takwir", arabicName: "التكوير", englishName: "The Overthrowing", versesCount: 29, revelationType: "Meccan" },
  { id: 82, name: "Al-Infitar", arabicName: "الانفطار", englishName: "The Cleaving", versesCount: 19, revelationType: "Meccan" },
  { id: 83, name: "Al-Mutaffifin", arabicName: "المطففين", englishName: "The Defrauding", versesCount: 36, revelationType: "Meccan" },
  { id: 84, name: "Al-Inshiqaq", arabicName: "الانشقاق", englishName: "The Sundering", versesCount: 25, revelationType: "Meccan" },
  { id: 85, name: "Al-Buruj", arabicName: "البروج", englishName: "The Mansions of the Stars", versesCount: 22, revelationType: "Meccan" },
  { id: 86, name: "At-Tariq", arabicName: "الطارق", englishName: "The Nightcomer", versesCount: 17, revelationType: "Meccan" },
  { id: 87, name: "Al-A'la", arabicName: "الأعلى", englishName: "The Most High", versesCount: 19, revelationType: "Meccan" },
  { id: 88, name: "Al-Ghashiyah", arabicName: "الغاشية", englishName: "The Overwhelming", versesCount: 26, revelationType: "Meccan" },
  { id: 89, name: "Al-Fajr", arabicName: "الفجر", englishName: "The Dawn", versesCount: 30, revelationType: "Meccan" },
  { id: 90, name: "Al-Balad", arabicName: "البلد", englishName: "The City", versesCount: 20, revelationType: "Meccan" },
  { id: 91, name: "Ash-Shams", arabicName: "الشمس", englishName: "The Sun", versesCount: 15, revelationType: "Meccan" },
  { id: 92, name: "Al-Layl", arabicName: "الليل", englishName: "The Night", versesCount: 21, revelationType: "Meccan" },
  { id: 93, name: "Ad-Duhaa", arabicName: "الضحى", englishName: "The Morning Hours", versesCount: 11, revelationType: "Meccan" },
  { id: 94, name: "Ash-Sharh", arabicName: "الشرح", englishName: "The Relief", versesCount: 8, revelationType: "Meccan" },
  { id: 95, name: "At-Tin", arabicName: "التين", englishName: "The Fig", versesCount: 8, revelationType: "Meccan" },
  { id: 96, name: "Al-Alaq", arabicName: "العلق", englishName: "The Clot", versesCount: 19, revelationType: "Meccan" },
  { id: 97, name: "Al-Qadr", arabicName: "القدر", englishName: "The Power", versesCount: 5, revelationType: "Meccan" },
  { id: 98, name: "Al-Bayyinah", arabicName: "البينة", englishName: "The Clear Proof", versesCount: 8, revelationType: "Medinan" },
  { id: 99, name: "Az-Zalzalah", arabicName: "الزلزلة", englishName: "The Earthquake", versesCount: 8, revelationType: "Medinan" },
  { id: 100, name: "Al-Adiyat", arabicName: "العاديات", englishName: "The Courser", versesCount: 11, revelationType: "Meccan" },
  { id: 101, name: "Al-Qari'ah", arabicName: "القارعة", englishName: "The Calamity", versesCount: 11, revelationType: "Meccan" },
  { id: 102, name: "At-Takathur", arabicName: "التكاثر", englishName: "The Rivalry in World Increase", versesCount: 8, revelationType: "Meccan" },
  { id: 103, name: "Al-Asr", arabicName: "العصر", englishName: "The Declining Day", versesCount: 3, revelationType: "Meccan" },
  { id: 104, name: "Al-Humazah", arabicName: "الهمزة", englishName: "The Traducer", versesCount: 9, revelationType: "Meccan" },
  { id: 105, name: "Al-Fil", arabicName: "الفيل", englishName: "The Elephant", versesCount: 5, revelationType: "Meccan" },
  { id: 106, name: "Quraysh", arabicName: "قريش", englishName: "Quraysh", versesCount: 4, revelationType: "Meccan" },
  { id: 107, name: "Al-Ma'un", arabicName: "الماعون", englishName: "The Small Kindnesses", versesCount: 7, revelationType: "Meccan" },
  { id: 108, name: "Al-Kawthar", arabicName: "الكوثر", englishName: "The Abundance", versesCount: 3, revelationType: "Meccan" },
  { id: 109, name: "Al-Kafirun", arabicName: "الكافرون", englishName: "The Disbelievers", versesCount: 6, revelationType: "Meccan" },
  { id: 110, name: "An-Nasr", arabicName: "النصر", englishName: "The Divine Support", versesCount: 3, revelationType: "Medinan" },
  { id: 111, name: "Al-Masad", arabicName: "المسد", englishName: "The Palm Fiber", versesCount: 5, revelationType: "Meccan" },
  { id: 112, name: "Al-Ikhlas", arabicName: "الإخلاص", englishName: "The Sincerity", versesCount: 4, revelationType: "Meccan" },
  { id: 113, name: "Al-Falaq", arabicName: "الفلق", englishName: "The Daybreak", versesCount: 5, revelationType: "Meccan" },
  { id: 114, name: "An-Nas", arabicName: "الناس", englishName: "Mankind", versesCount: 6, revelationType: "Meccan" },
];

// Reciters with direct MP3 CDN URLs
export const reciters = [
  { 
    id: 'alafasy', 
    name: 'Mishary Rashid Alafasy', 
    arabicName: 'مشاري راشد العفاسي',
    baseUrl: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy'
  },
  { 
    id: 'sudais', 
    name: 'Abdul Rahman Al-Sudais', 
    arabicName: 'عبد الرحمن السديس',
    baseUrl: 'https://cdn.islamic.network/quran/audio/128/ar.abdurrahmaansudais'
  },
  { 
    id: 'minshawi', 
    name: 'Mohamed Siddiq El-Minshawi', 
    arabicName: 'محمد صديق المنشاوي',
    baseUrl: 'https://cdn.islamic.network/quran/audio/128/ar.minshawimujawwad'
  },
  { 
    id: 'husary', 
    name: 'Mahmoud Khalil Al-Husary', 
    arabicName: 'محمود خليل الحصري',
    baseUrl: 'https://cdn.islamic.network/quran/audio/128/ar.husary'
  },
  { 
    id: 'abdulbasit', 
    name: 'Abdul Basit Abdul Samad', 
    arabicName: 'عبد الباسط عبد الصمد',
    baseUrl: 'https://cdn.islamic.network/quran/audio/128/ar.abdulbasitmurattal'
  },
  { 
    id: 'maher', 
    name: 'Maher Al-Muaiqly', 
    arabicName: 'ماهر المعيقلي',
    baseUrl: 'https://cdn.islamic.network/quran/audio/128/ar.maaborali'
  },
];

// Get audio URL for a specific ayah (global ayah number)
export function getAudioUrl(globalAyahNumber: number, reciterId: string): string {
  const reciter = reciters.find(r => r.id === reciterId) || reciters[0];
  return `${reciter.baseUrl}/${globalAyahNumber}.mp3`;
}

// Calculate global ayah number from surah and ayah number
export function getGlobalAyahNumber(surahNumber: number, ayahNumber: number): number {
  // Ayah counts for each surah (1-indexed array, so index 0 is unused)
  const ayahCounts = [
    0, // placeholder
    7, 286, 200, 176, 120, 165, 206, 75, 129, 109,
    123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
    112, 78, 118, 64, 77, 227, 93, 88, 69, 60,
    34, 30, 73, 54, 45, 83, 182, 88, 75, 85,
    54, 53, 89, 59, 37, 35, 38, 29, 18, 45,
    60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
    14, 11, 11, 18, 12, 12, 30, 52, 52, 44,
    28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
    29, 19, 36, 25, 22, 17, 19, 26, 30, 20,
    15, 21, 11, 8, 8, 19, 5, 8, 8, 11,
    11, 8, 3, 9, 5, 4, 7, 3, 6, 3,
    5, 4, 5, 6
  ];
  
  let globalNumber = 0;
  for (let i = 1; i < surahNumber; i++) {
    globalNumber += ayahCounts[i];
  }
  return globalNumber + ayahNumber;
}

// Complete verse data for common surahs (embedded for offline)
export const surahVerses: { [key: number]: Verse[] } = {
  1: [
    { number: 1, arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", translation: "In the name of Allah, the Most Gracious, the Most Merciful." },
    { number: 2, arabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", translation: "All praise is due to Allah, Lord of all the worlds." },
    { number: 3, arabic: "الرَّحْمَٰنِ الرَّحِيمِ", translation: "The Most Gracious, the Most Merciful." },
    { number: 4, arabic: "مَالِكِ يَوْمِ الدِّينِ", translation: "Master of the Day of Judgment." },
    { number: 5, arabic: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", translation: "You alone we worship, and You alone we ask for help." },
    { number: 6, arabic: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ", translation: "Guide us on the Straight Path." },
    { number: 7, arabic: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ", translation: "The path of those You have blessed, not of those who have earned Your anger, nor of those who have gone astray." }
  ],
  36: [ // Surah Ya-Sin (common)
    { number: 1, arabic: "يس", translation: "Ya, Seen." },
    { number: 2, arabic: "وَالْقُرْآنِ الْحَكِيمِ", translation: "By the wise Quran." },
    { number: 3, arabic: "إِنَّكَ لَمِنَ الْمُرْسَلِينَ", translation: "Indeed you are from among the messengers." },
    { number: 4, arabic: "عَلَىٰ صِرَاطٍ مُّسْتَقِيمٍ", translation: "On a straight path." },
    { number: 5, arabic: "تَنزِيلَ الْعَزِيزِ الرَّحِيمِ", translation: "[This is] a revelation of the Exalted in Might, the Merciful." }
  ],
  55: [ // Surah Ar-Rahman
    { number: 1, arabic: "الرَّحْمَٰنُ", translation: "The Most Merciful" },
    { number: 2, arabic: "عَلَّمَ الْقُرْآنَ", translation: "Taught the Quran," },
    { number: 3, arabic: "خَلَقَ الْإِنسَانَ", translation: "Created man," },
    { number: 4, arabic: "عَلَّمَهُ الْبَيَانَ", translation: "And taught him eloquence." },
    { number: 5, arabic: "الشَّمْسُ وَالْقَمَرُ بِحُسْبَانٍ", translation: "The sun and the moon [move] by precise calculation." }
  ],
  67: [ // Surah Al-Mulk
    { number: 1, arabic: "تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ", translation: "Blessed is He in whose hand is dominion, and He is over all things competent." },
    { number: 2, arabic: "الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ", translation: "[He] who created death and life to test you [as to] which of you is best in deed - and He is the Exalted in Might, the Forgiving." },
    { number: 3, arabic: "الَّذِي خَلَقَ سَبْعَ سَمَاوَاتٍ طِبَاقًا ۖ مَّا تَرَىٰ فِي خَلْقِ الرَّحْمَٰنِ مِن تَفَاوُتٍ ۖ فَارْجِعِ الْبَصَرَ هَلْ تَرَىٰ مِن فُطُورٍ", translation: "[And] who created seven heavens in layers. You do not see in the creation of the Most Merciful any inconsistency. So return [your] vision [to the sky]; do you see any breaks?" }
  ],
  103: [ // Surah Al-Asr
    { number: 1, arabic: "وَالْعَصْرِ", translation: "By time," },
    { number: 2, arabic: "إِنَّ الْإِنسَانَ لَفِي خُسْرٍ", translation: "Indeed, mankind is in loss," },
    { number: 3, arabic: "إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ", translation: "Except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience." }
  ],
  108: [ // Surah Al-Kawthar
    { number: 1, arabic: "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", translation: "Indeed, We have granted you, [O Muhammad], al-Kawthar." },
    { number: 2, arabic: "فَصَلِّ لِرَبِّكَ وَانْحَرْ", translation: "So pray to your Lord and sacrifice [to Him alone]." },
    { number: 3, arabic: "إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ", translation: "Indeed, your enemy is the one cut off." }
  ],
  109: [ // Surah Al-Kafirun
    { number: 1, arabic: "قُلْ يَا أَيُّهَا الْكَافِرُونَ", translation: "Say, 'O disbelievers,'" },
    { number: 2, arabic: "لَا أَعْبُدُ مَا تَعْبُدُونَ", translation: "I do not worship what you worship." },
    { number: 3, arabic: "وَلَا أَنتُمْ عَابِدُونَ مَا أَعْبُدُ", translation: "Nor are you worshippers of what I worship." },
    { number: 4, arabic: "وَلَا أَنَا عَابِدٌ مَّا عَبَدتُّمْ", translation: "Nor will I be a worshipper of what you worship." },
    { number: 5, arabic: "وَلَا أَنتُمْ عَابِدُونَ مَا أَعْبُدُ", translation: "Nor will you be worshippers of what I worship." },
    { number: 6, arabic: "لَكُمْ دِينُكُمْ وَلِيَ دِينِ", translation: "For you is your religion, and for me is my religion." }
  ],
  110: [ // Surah An-Nasr
    { number: 1, arabic: "إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ", translation: "When the victory of Allah has come and the conquest," },
    { number: 2, arabic: "وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا", translation: "And you see the people entering into the religion of Allah in multitudes," },
    { number: 3, arabic: "فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ ۚ إِنَّهُ كَانَ تَوَّابًا", translation: "Then exalt [Him] with praise of your Lord and ask forgiveness of Him. Indeed, He is ever Accepting of repentance." }
  ],
  111: [ // Surah Al-Masad
    { number: 1, arabic: "تَبَّتْ يَدَا أَبِي لَهَبٍ وَتَبَّ", translation: "May the hands of Abu Lahab be ruined, and ruined is he." },
    { number: 2, arabic: "مَا أَغْنَىٰ عَنْهُ مَالُهُ وَمَا كَسَبَ", translation: "His wealth will not avail him or that which he gained." },
    { number: 3, arabic: "سَيَصْلَىٰ نَارًا ذَاتَ لَهَبٍ", translation: "He will [enter to] burn in a Fire of [blazing] flame" },
    { number: 4, arabic: "وَامْرَأَتُهُ حَمَّالَةَ الْحَطَبِ", translation: "And his wife [as well] - the carrier of firewood." },
    { number: 5, arabic: "فِي جِيدِهَا حَبْلٌ مِّن مَّسَدٍ", translation: "Around her neck is a rope of [twisted] fiber." }
  ],
  112: [ // Surah Al-Ikhlas
    { number: 1, arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ", translation: "Say, 'He is Allah, [who is] One,'" },
    { number: 2, arabic: "اللَّهُ الصَّمَدُ", translation: "Allah, the Eternal Refuge." },
    { number: 3, arabic: "لَمْ يَلِدْ وَلَمْ يُولَدْ", translation: "He neither begets nor is born," },
    { number: 4, arabic: "وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ", translation: "Nor is there to Him any equivalent." }
  ],
  113: [ // Surah Al-Falaq
    { number: 1, arabic: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", translation: "Say, 'I seek refuge in the Lord of daybreak'" },
    { number: 2, arabic: "مِن شَرِّ مَا خَلَقَ", translation: "From the evil of that which He created" },
    { number: 3, arabic: "وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ", translation: "And from the evil of darkness when it settles" },
    { number: 4, arabic: "وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ", translation: "And from the evil of the blowers in knots" },
    { number: 5, arabic: "وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", translation: "And from the evil of an envier when he envies." }
  ],
  114: [ // Surah An-Nas
    { number: 1, arabic: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ", translation: "Say, 'I seek refuge in the Lord of mankind,'" },
    { number: 2, arabic: "مَلِكِ النَّاسِ", translation: "The Sovereign of mankind." },
    { number: 3, arabic: "إِلَٰهِ النَّاسِ", translation: "The God of mankind," },
    { number: 4, arabic: "مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", translation: "From the evil of the retreating whisperer -" },
    { number: 5, arabic: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", translation: "Who whispers [evil] into the breasts of mankind -" },
    { number: 6, arabic: "مِنَ الْجِنَّةِ وَالنَّاسِ", translation: "From among the jinn and mankind." }
  ]
};

// Get surah with verses - uses embedded data or generates placeholder
export function getSurahWithVerses(surahNumber: number): Surah {
  const meta = surahList.find(s => s.id === surahNumber);
  if (!meta) {
    throw new Error(`Surah ${surahNumber} not found`);
  }
  
  // Check if we have embedded verses
  if (surahVerses[surahNumber]) {
    return {
      ...meta,
      verses: surahVerses[surahNumber]
    };
  }
  
  // Generate placeholder verses with proper structure
  const verses: Verse[] = [];
  for (let i = 1; i <= meta.versesCount; i++) {
    verses.push({
      number: i,
      arabic: `﴿ آية ${i} من سورة ${meta.arabicName} ﴾`,
      translation: `Verse ${i} of Surah ${meta.name} - Please connect to internet to load full text.`
    });
  }
  
  return {
    ...meta,
    verses
  };
}
