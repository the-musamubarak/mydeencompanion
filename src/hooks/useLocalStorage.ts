import { useState, useRef, useCallback } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  merge?: (stored: unknown) => T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (!item) return initialValue;
      const parsed = JSON.parse(item);
      return merge ? merge(parsed) : parsed;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Always holds the latest value so rapid successive updates never use stale state
  const latest = useRef<T>(storedValue);

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(latest.current) : value;
      latest.current = valueToStore;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key]);

  return [storedValue, setValue];
}

export type ColorTheme = 'teal' | 'sage' | 'emerald' | 'ocean' | 'royal' | 'sunset' | 'rose' | 'midnight';
export type ThemeMode = 'auto' | 'light' | 'dark' | 'amoled' | 'sepia';
export type ReaderLeading = 'compact' | 'normal' | 'relaxed';
export type ReaderMode = 'verses' | 'mushaf';

export const READER_SIZE_BY_FONT = { small: 1.5, medium: 1.9, large: 2.3 } as const;
export const READER_LEADING_VALUE: Record<ReaderLeading, number> = { compact: 1.9, normal: 2.3, relaxed: 2.8 };

export interface ReadingSession {
  surahId: number;
  lastVerse: number;
  date: string; // ISO date string (YYYY-MM-DD)
}

export interface DailyReadingProgress {
  verses: number;
  pages: number;
}

export interface UserSettings {
  name: string;
  fontSize: 'small' | 'medium' | 'large';
  darkMode: boolean;
  lastSurah: number | null;
  lastVerse: number | null;
  bookmarkedVerses: { surahId: number; verseNumber: number }[];
  bookmarkedAzkar: string[];
  tasbeehCounts: Record<string, number>;
  azkarProgress: Record<string, Record<number, number>>;
  favoriteSurahs: number[];
  favoriteHadiths: number[];
  recentlyReadSurahs: number[];
  readingSessions: ReadingSession[]; // Track reading with dates
  lastReadDate: string | null; // Last date user read (YYYY-MM-DD)
  currentStreak: number; // Current streak count
  audioRepeatMode: 'none' | 'one' | 'surah' | 'continuous';
  selectedReciter: string;
  prayerNotifications: boolean;
  audioSpeed: number;
  nightModeSchedule: { enabled: boolean; start: string; end: string };
  lastAzkarResetDate?: string; // Date when azkar was last reset
  lastAzkarResetHour?: number; // Hour when azkar was last reset
  /** Bumped when the default look changes, so existing installs move to it once. */
  themeRevision?: number;
  hasCompletedTutorial?: boolean; // Whether user has completed the app tutorial
  showTransliteration: boolean; // Show transliteration alongside Arabic text
  // Adhan settings
  adhanReciter: 'mishary' | 'makkah' | 'madinah';
  disabledAdhanPrayers: string[]; // List of prayer names with Adhan disabled
  calculationMethod: string; // Prayer time calculation method
  // Tasbeeh reminder settings
  tasbeehReminderEnabled: boolean;
  tasbeehReminderInterval: number; // in minutes
  // Notification settings
  adhanNotificationsEnabled: boolean; // Master switch for Adhan notifications
  azkarReminderEnabled: boolean; // Morning/Evening Azkar reminders
  morningAzkarTime: string; // HH:mm format
  eveningAzkarTime: string; // HH:mm format
  quranReminderEnabled: boolean; // Daily Quran reading reminder
  quranReminderTime: string; // HH:mm format
  // Appearance
  colorTheme: ColorTheme;
  themeMode?: ThemeMode; // falls back to darkMode for existing users
  // Quran reader
  readerSize?: number; // Arabic text size in rem (falls back to fontSize)
  readerLeading?: ReaderLeading;
  readerMode?: ReaderMode;
  showTranslation?: boolean;
  showTajweed?: boolean;
  hijriAdjustment?: number; // -2..+2 days, to follow local moon sighting (default 0)
  showArabic?: boolean; // show the Arabic text layer (default on)
  followWords?: boolean; // highlight the word being recited while audio plays (default on)
  reciterTiming?: Record<string, Partial<{ lead: number; tail: number; madd: number }>>; // highlight timing tuned per reciter
  // Cached location for prayer times
  cachedLocation?: {
    lat: number;
    lng: number;
    name?: string;
    city?: string;
    state?: string;
    country?: string;
  };
  // Reading goals
  dailyVerseGoal?: number;
  dailyPageGoal?: number;
  dailyReadingProgress?: Record<string, DailyReadingProgress>; // Keyed by date YYYY-MM-DD
}

export const defaultSettings: UserSettings = {
  name: '',
  fontSize: 'medium',
  darkMode: false,
  lastSurah: null,
  lastVerse: null,
  bookmarkedVerses: [],
  bookmarkedAzkar: [],
  tasbeehCounts: {},
  azkarProgress: {},
  favoriteSurahs: [],
  favoriteHadiths: [],
  recentlyReadSurahs: [],
  readingSessions: [],
  lastReadDate: null,
  currentStreak: 0,
  audioRepeatMode: 'surah',
  selectedReciter: 'alafasy',
  prayerNotifications: false,
  audioSpeed: 1,
  nightModeSchedule: { enabled: false, start: '20:00', end: '06:00' },
  showTransliteration: false,
  adhanReciter: 'mishary',
  disabledAdhanPrayers: [],
  calculationMethod: 'MuslimWorldLeague',
  tasbeehReminderEnabled: false,
  tasbeehReminderInterval: 30,
  adhanNotificationsEnabled: true,
  azkarReminderEnabled: true,
  morningAzkarTime: '06:00',
  eveningAzkarTime: '18:00',
  quranReminderEnabled: true,
  quranReminderTime: '20:00',
  colorTheme: 'emerald',
  themeRevision: 4,
};

export function useUserSettings() {
  return useLocalStorage<UserSettings>('quran-app-settings', defaultSettings, (stored) => {
    const merged = { ...defaultSettings, ...(stored as Partial<UserSettings>) };
    // Majestic Emerald became the default look (revision 4): move existing installs to it once; they can change it after.
    if ((merged.themeRevision ?? 0) < 4) return { ...merged, colorTheme: 'emerald' as ColorTheme, themeRevision: 4 };
    return merged;
  });
}
