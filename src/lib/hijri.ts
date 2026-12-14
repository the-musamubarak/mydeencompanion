/**
 * One source for Hijri dates across the app (Home greeting, Islamic calendar).
 * Uses the Umm al-Qura calendar from the browser's Intl, plus an optional adjustment of up to two days for places that
 * follow local moon sighting, which can differ from the calculated calendar by a day.
 */

export const HIJRI_MONTHS = [
  { name: 'Muharram', arabic: 'مُحَرَّم' },
  { name: 'Safar', arabic: 'صَفَر' },
  { name: 'Rabi al-Awwal', arabic: 'رَبيع الأوّل' },
  { name: 'Rabi al-Thani', arabic: 'رَبيع الثاني' },
  { name: 'Jumada al-Awwal', arabic: 'جُمادى الأولى' },
  { name: 'Jumada al-Thani', arabic: 'جُمادى الآخرة' },
  { name: 'Rajab', arabic: 'رَجَب' },
  { name: 'Shaban', arabic: 'شَعْبان' },
  { name: 'Ramadan', arabic: 'رَمَضان' },
  { name: 'Shawwal', arabic: 'شَوّال' },
  { name: 'Dhul Qadah', arabic: 'ذو القَعْدة' },
  { name: 'Dhul Hijjah', arabic: 'ذو الحِجّة' },
] as const;

export interface HijriDate {
  year: number;
  month: number; // 1-12
  day: number;
}

const DAY_MS = 86_400_000;
const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  timeZone: 'UTC',
});

// Calendar dates are handled at noon UTC so a time zone can never push them across midnight.
const noonUtc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d, 12));

function umAlQura(date: Date): HijriDate {
  const parts = formatter.formatToParts(date);
  const get = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? '0', 10);
  return { year: get('year'), month: get('month'), day: get('day') };
}

const compare = (a: HijriDate, b: HijriDate) => a.year - b.year || a.month - b.month || a.day - b.day;

/** Hijri date for a local calendar date. adjustDays: -2..+2 to follow local sighting. */
export function toHijri(date: Date, adjustDays = 0): HijriDate {
  return umAlQura(noonUtc(date.getFullYear(), date.getMonth(), date.getDate() + adjustDays));
}

const EPOCH_MS = (1948439.5 - 2440587.5) * DAY_MS; // 1 Muharram, year 1 AH (civil estimate)

/** Local calendar date (midnight) for a Hijri date, or null if that day does not exist in the month. */
export function hijriToGregorian(year: number, month: number, day: number, adjustDays = 0): Date | null {
  const guess = new Date(EPOCH_MS + ((year - 1) * 354.36707 + (month - 1) * 29.530589 + (day - 1)) * DAY_MS);
  let t = noonUtc(guess.getUTCFullYear(), guess.getUTCMonth(), guess.getUTCDate());
  const target: HijriDate = { year, month, day };
  for (let i = 0; i < 70; i++) {
    const c = compare(umAlQura(t), target);
    if (c === 0) {
      const shifted = new Date(t.getTime() - adjustDays * DAY_MS);
      return new Date(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
    }
    t = new Date(t.getTime() + (c < 0 ? DAY_MS : -DAY_MS));
  }
  return null;
}

export function daysInHijriMonth(year: number, month: number, adjustDays = 0): number {
  const start = hijriToGregorian(year, month, 1, adjustDays);
  const next = month === 12 ? hijriToGregorian(year + 1, 1, 1, adjustDays) : hijriToGregorian(year, month + 1, 1, adjustDays);
  if (!start || !next) return 30;
  return Math.round((next.getTime() - start.getTime()) / DAY_MS);
}

export function formatHijri(h: HijriDate): string {
  return `${h.day} ${HIJRI_MONTHS[h.month - 1]?.name ?? ''} ${h.year} AH`;
}
