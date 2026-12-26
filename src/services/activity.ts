import type { DayActivity, UserSettings } from '@/hooks/useLocalStorage';

/**
 * Everything the reader does that counts toward progress, streaks and the wraps goes through here, so the
 * rules live in one place:
 *  - a verse counts as read once per day (re-reading it the same day does not count again);
 *  - a day joins the streak when the reader reads or listens to at least one verse;
 *  - a streak shown on screen is 0 once a whole day has been missed, even before the reader opens the app again.
 * All functions are pure: they take settings and return new settings.
 */

const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** The local calendar day before `key`. */
export function previousDay(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d - 1));
}

function withDay(settings: UserSettings, key: string, change: (day: DayActivity) => DayActivity): UserSettings {
  const activity = settings.activity ?? {};
  return { ...settings, activity: { ...activity, [key]: change({ ...(activity[key] ?? {}) }) } };
}

/** Moves the streak forward for a day with Quran activity (idempotent within a day). */
export function markQuranDay(settings: UserSettings, now: Date): UserSettings {
  const today = dayKey(now);
  if (settings.lastReadDate === today) return settings;
  const continues = settings.lastReadDate === previousDay(today);
  const currentStreak = continues ? (settings.currentStreak || 0) + 1 : 1;
  return {
    ...settings,
    lastReadDate: today,
    currentStreak,
    longestStreak: Math.max(settings.longestStreak ?? 0, currentStreak, settings.currentStreak || 0),
  };
}

/** The streak as it stands now: kept if the reader was active today or yesterday, otherwise broken (0). */
export function effectiveStreak(settings: Pick<UserSettings, 'currentStreak' | 'lastReadDate'>, now: Date): number {
  const today = dayKey(now);
  const last = settings.lastReadDate;
  if (last === today || last === previousDay(today)) return settings.currentStreak || 0;
  return 0;
}

/** Counts a verse as read today (once), adds it to today's goal, the surah tally and the streak. */
export function recordVerseRead(settings: UserSettings, surahId: number, verse: number, now: Date): UserSettings {
  const today = dayKey(now);
  const key = `${surahId}:${verse}`;
  const counted = settings.versesCountedToday?.date === today ? settings.versesCountedToday.keys : [];
  if (counted.includes(key)) return settings;

  const progress = settings.dailyReadingProgress?.[today] ?? { verses: 0, pages: 0 };
  let next: UserSettings = {
    ...settings,
    versesCountedToday: { date: today, keys: [...counted, key] },
    dailyReadingProgress: { ...settings.dailyReadingProgress, [today]: { verses: progress.verses + 1, pages: progress.pages + 1 / 15 } },
  };
  next = withDay(next, today, (d) => ({ ...d, v: (d.v ?? 0) + 1, s: { ...d.s, [surahId]: (d.s?.[surahId] ?? 0) + 1 } }));
  return markQuranDay(next, now);
}

/** Counts a verse listened to (the player reached it); listening also keeps the streak. */
export function recordVerseHeard(settings: UserSettings, surahId: number, now: Date): UserSettings {
  const today = dayKey(now);
  const next = withDay(settings, today, (d) => ({ ...d, l: (d.l ?? 0) + 1, s: { ...d.s, [surahId]: (d.s?.[surahId] ?? 0) + 1 } }));
  return markQuranDay(next, now);
}

export function recordTasbeeh(settings: UserSettings, count: number, now: Date): UserSettings {
  if (count <= 0) return settings;
  return withDay(settings, dayKey(now), (d) => ({ ...d, t: (d.t ?? 0) + count }));
}

export function recordAzkar(settings: UserSettings, count: number, now: Date): UserSettings {
  if (count <= 0) return settings;
  return withDay(settings, dayKey(now), (d) => ({ ...d, a: (d.a ?? 0) + count }));
}
