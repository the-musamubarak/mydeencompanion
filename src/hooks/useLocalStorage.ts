import { useState, useRef, useCallback } from 'react';
import type { ContentLang } from '@/services/translations';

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
  /** Saved verses. `collection` is the id of one of bookmarkCollections; without it the verse is unsorted. */
  bookmarkedVerses: { surahId: number; verseNumber: number; collection?: string }[];
  /** The user's named bookmark collections, in the order they made them. */
  bookmarkCollections?: { id: string; name: string }[];
  /** The collection the reader last saved a verse into; new bookmarks go there first. */
  lastBookmarkCollection?: string;
  /** Collection a verse was in when its bookmark was removed ("surah:verse" → id), so bookmarking it again puts it back. */
  removedBookmarkCollections?: Record<string, string>;
  /** Single ayahs the reader has favourited (the heart on a verse), separate from whole favourite surahs. */
  favoriteVerses?: { surahId: number; verseNumber: number }[];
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
  asrMadhab?: 'standard' | 'hanafi'; // Asr: standard (Shafi'i, Maliki, Hanbali) or Hanafi (later)
  highLatitudeRule?: 'auto' | 'middleOfTheNight' | 'seventhOfTheNight' | 'twilightAngle';
  prayerAdjustments?: Partial<Record<'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha', number>>; // minutes, to match the local mosque
  // Tasbeeh reminder settings
  tasbeehReminderEnabled: boolean;
  tasbeehReminderInterval: number; // in minutes
  // Notification settings
  adhanNotificationsEnabled: boolean; // Master switch for Adhan notifications
  adhanOnSilent: boolean; // Play the adhan as an alarm, so it is heard when the phone is on silent (Android)
  azkarReminderEnabled: boolean; // Morning/Evening Azkar reminders
  morningAzkarTime: string; // HH:mm format
  eveningAzkarTime: string; // HH:mm format
  quranReminderEnabled: boolean; // Daily Quran reading reminder
  quranReminderTime: string; // HH:mm format
  streakReminderEnabled: boolean; // Daily nudge when no verse has been read yet that day
  streakReminderTime: string; // HH:mm format
  // Appearance
  colorTheme: ColorTheme;
  themeMode?: ThemeMode; // falls back to darkMode for existing users
  // Quran reader
  readerSize?: number; // Arabic text size in rem (falls back to fontSize)
  readerLeading?: ReaderLeading;
  readerMode?: ReaderMode;
  showTranslation?: boolean;
  /** Chosen translation (services/translations); without one, the default is shown. */
  translationId?: string;
  /** Language of the explained hadith; without one, it follows the translation. */
  hadithLanguage?: ContentLang;
  showTajweed?: boolean;
  hijriAdjustment?: number; // -2..+2 days, to follow local moon sighting (default 0)
  showArabic?: boolean; // show the Arabic text layer (default on)
  followWords?: boolean; // highlight the word being recited while audio plays (default on)
  highlightLeadMs?: number; // how far ahead of the audio clock the highlight runs, in ms (default 60; Bluetooth needs more)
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
  /** What the reader did each day (local YYYY-MM-DD), for streaks and the monthly and yearly wraps. */
  activity?: Record<string, DayActivity>;
  /** Verses already counted today ("surah:verse"), so re-reading a verse the same day is not counted twice. */
  versesCountedToday?: { date: string; keys: string[] };
  /** Longest run of consecutive days with Quran reading or listening. */
  longestStreak?: number;
  /** Wraps the reader has already opened ("2026-11", "2026"), so the invitation on Today goes quiet. */
  seenWraps?: string[];
}

/** One day of activity. Short keys keep a year of history small in storage. */
export interface DayActivity {
  /** Verses read (each verse once a day). */
  v?: number;
  /** Verses listened to. */
  l?: number;
  /** Verses read or heard per surah: { [surahId]: count }. */
  s?: Record<number, number>;
  /** Tasbeeh counted. */
  t?: number;
  /** Azkar recited (each tap of a dhikr counter). */
  a?: number;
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
  adhanOnSilent: true,
  azkarReminderEnabled: true,
  morningAzkarTime: '06:00',
  eveningAzkarTime: '18:00',
  quranReminderEnabled: true,
  quranReminderTime: '20:00',
  streakReminderEnabled: true,
  streakReminderTime: '21:00',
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
