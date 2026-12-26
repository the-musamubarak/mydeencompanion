import type { DayActivity, UserSettings } from '@/hooks/useLocalStorage';
import { surahList, type SurahMeta } from '@/services/quranService';
import { HIJRI_MONTHS, toHijri } from '@/lib/hijri';
import { dayKey } from '@/services/activity';

/**
 * Monthly and yearly wraps, built from settings.activity (see services/activity).
 *
 * When they appear:
 *  - a month's wrap is ready from the 1st of the next month; Today invites the reader for the first 7 days,
 *    and every past month with activity stays in the wraps list;
 *  - the year's wrap opens on 1 December (as the year draws to a close), keeps counting to 31 December,
 *    and Today invites the reader until 31 January. Opened in December it says "so far"; from January it is final.
 */

export type WrapPeriod = { kind: 'month'; year: number; month: number } | { kind: 'year'; year: number };

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const surahById = new Map(surahList.map((s) => [s.id, s]));

export const periodId = (p: WrapPeriod) => (p.kind === 'year' ? String(p.year) : `${p.year}-${String(p.month).padStart(2, '0')}`);

export function parsePeriod(id: string): WrapPeriod | null {
  const m = /^(\d{4})(?:-(\d{2}))?$/.exec(id);
  if (!m) return null;
  const year = Number(m[1]);
  if (!m[2]) return { kind: 'year', year };
  const month = Number(m[2]);
  return month >= 1 && month <= 12 ? { kind: 'month', year, month } : null;
}

export const periodTitle = (p: WrapPeriod) => (p.kind === 'year' ? String(p.year) : `${MONTHS[p.month - 1]} ${p.year}`);
export const periodShort = (p: WrapPeriod) => (p.kind === 'year' ? String(p.year) : MONTHS[p.month - 1]);

/** First and last day (inclusive) of the period. */
function bounds(p: WrapPeriod): [Date, Date] {
  return p.kind === 'year'
    ? [new Date(p.year, 0, 1), new Date(p.year, 11, 31)]
    : [new Date(p.year, p.month - 1, 1), new Date(p.year, p.month, 0)];
}

/** Hijri months the period spans, e.g. "Jumada al-Awwal – Jumada al-Thani 1448". */
export function hijriSpan(p: WrapPeriod, adjust = 0): string {
  const [from, to] = bounds(p);
  const a = toHijri(from, adjust);
  const b = toHijri(to, adjust);
  const name = (m: number) => HIJRI_MONTHS[m - 1].name;
  if (a.year === b.year && a.month === b.month) return `${name(a.month)} ${a.year}`;
  if (a.year === b.year) return `${name(a.month)} – ${name(b.month)} ${a.year}`;
  return `${name(a.month)} ${a.year} – ${name(b.month)} ${b.year}`;
}

export interface WrapStats {
  period: WrapPeriod;
  /** Days in the period so far (to today for a period still running). */
  daysInPeriod: number;
  /** Days with any activity. */
  activeDays: number;
  /** Days with Quran reading or listening. */
  quranDays: number;
  versesRead: number;
  versesHeard: number;
  tasbeeh: number;
  azkar: number;
  topSurahs: { surah: SurahMeta; count: number }[];
  /** Longest run of consecutive Quran days inside the period. */
  longestRun: number;
  bestDay: { date: Date; verses: number } | null;
  favouriteWeekday: string | null;
  /** Quran days per day of a month (month wrap), or per month (year wrap). */
  rhythm: number[];
  /** Whether the period is still running on `now`. */
  inProgress: boolean;
  persona: { title: string; line: string };
}

const quranOf = (d?: DayActivity) => (d?.v ?? 0) + (d?.l ?? 0);

export function computeWrap(settings: UserSettings, period: WrapPeriod, now: Date): WrapStats {
  const activity = settings.activity ?? {};
  const [from, to] = bounds(period);
  const end = now < to ? new Date(now.getFullYear(), now.getMonth(), now.getDate()) : to;
  const inProgress = now <= to;

  let daysInPeriod = 0, activeDays = 0, quranDays = 0, versesRead = 0, versesHeard = 0, tasbeeh = 0, azkar = 0;
  let run = 0, longestRun = 0;
  let bestDay: WrapStats['bestDay'] = null;
  const surahCounts = new Map<number, number>();
  const weekday = new Array(7).fill(0);
  const rhythm = new Array(period.kind === 'year' ? 12 : to.getDate()).fill(0);

  for (let d = new Date(from); d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    daysInPeriod++;
    const day = activity[dayKey(d)];
    const q = quranOf(day);
    if (day && (q || day.t || day.a)) activeDays++;
    if (q) {
      quranDays++;
      run++;
      longestRun = Math.max(longestRun, run);
      weekday[d.getDay()]++;
      rhythm[period.kind === 'year' ? d.getMonth() : d.getDate() - 1]++;
      if (!bestDay || q > bestDay.verses) bestDay = { date: new Date(d), verses: q };
    } else run = 0;
    versesRead += day?.v ?? 0;
    versesHeard += day?.l ?? 0;
    tasbeeh += day?.t ?? 0;
    azkar += day?.a ?? 0;
    for (const [id, n] of Object.entries(day?.s ?? {})) surahCounts.set(Number(id), (surahCounts.get(Number(id)) ?? 0) + n);
  }

  const topSurahs = [...surahCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, period.kind === 'year' ? 5 : 3)
    .flatMap(([id, count]) => {
      const surah = surahById.get(id);
      return surah ? [{ surah, count }] : [];
    });
  const maxWeekday = Math.max(...weekday);
  const favouriteWeekday = maxWeekday > 0 ? WEEKDAYS[weekday.indexOf(maxWeekday)] : null;

  return {
    period, daysInPeriod, activeDays, quranDays, versesRead, versesHeard, tasbeeh, azkar, topSurahs, longestRun,
    bestDay, favouriteWeekday, rhythm, inProgress,
    persona: personaFor({ daysInPeriod, quranDays, versesRead, versesHeard, tasbeeh, azkar, longestRun }),
  };
}

/** A light-hearted title for the reader, from what they did most. */
function personaFor(s: { daysInPeriod: number; quranDays: number; versesRead: number; versesHeard: number; tasbeeh: number; azkar: number; longestRun: number }) {
  const share = s.daysInPeriod ? s.quranDays / s.daysInPeriod : 0;
  if (share >= 0.8) return { title: 'The Steadfast', line: 'You came back to the Quran almost every single day.' };
  if (s.longestRun >= 7) return { title: 'The Devoted', line: 'You kept a streak going for a week or more. Consistency is beloved to Allah.' };
  if (s.versesHeard > s.versesRead * 1.5 && s.versesHeard > 0) return { title: 'The Listener', line: 'You let the recitation fill your days.' };
  if (s.tasbeeh + s.azkar > (s.versesRead + s.versesHeard) * 2) return { title: 'The Rememberer', line: 'Your tongue stayed moist with the remembrance of Allah.' };
  if (s.versesRead >= 300) return { title: 'The Reciter', line: 'Page after page, you kept reading.' };
  if (s.quranDays > 0) return { title: 'The Returner', line: 'Every return to the Quran is a door that opens. Keep knocking.' };
  return { title: 'A New Beginning', line: 'A quiet stretch. Every new month is a fresh start.' };
}

export const hasActivity = (s: WrapStats) => s.activeDays > 0;

/** Wraps to invite the reader to on Today, now: last month's (days 1–7) and the year's (1 Dec – 31 Jan). */
export function wrapsDue(settings: UserSettings, now: Date): WrapPeriod[] {
  const due: WrapPeriod[] = [];
  const seen = new Set(settings.seenWraps ?? []);
  if (now.getDate() <= 7) {
    const last = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const p: WrapPeriod = { kind: 'month', year: last.getFullYear(), month: last.getMonth() + 1 };
    if (!seen.has(periodId(p)) && hasActivity(computeWrap(settings, p, now))) due.push(p);
  }
  const yearP: WrapPeriod | null =
    now.getMonth() === 11 ? { kind: 'year', year: now.getFullYear() } : now.getMonth() === 0 ? { kind: 'year', year: now.getFullYear() - 1 } : null;
  if (yearP) {
    // Opened in December it is "so far"; invite once more in January for the final numbers.
    const key = now.getMonth() === 11 ? `${yearP.year}-early` : String(yearP.year);
    if (!seen.has(key) && !seen.has(String(yearP.year)) && hasActivity(computeWrap(settings, yearP, now))) due.unshift(yearP);
  }
  return due;
}

/** The key to store once the reader opens a wrap. */
export const seenKey = (p: WrapPeriod, now: Date) => (p.kind === 'year' && now.getFullYear() === p.year ? `${p.year}-early` : periodId(p));

/** Every wrap the reader can open now, newest first: finished months with activity, and years (from 1 December). */
export function availableWraps(settings: UserSettings, now: Date): WrapPeriod[] {
  const keys = Object.keys(settings.activity ?? {}).sort();
  if (!keys.length) return [];
  const [fy, fm] = keys[0].split('-').map(Number);
  const out: WrapPeriod[] = [];
  for (let y = now.getFullYear(); y >= fy; y--) {
    if (y < now.getFullYear() || now.getMonth() === 11) {
      const p: WrapPeriod = { kind: 'year', year: y };
      if (hasActivity(computeWrap(settings, p, now))) out.push(p);
    }
    const lastMonth = y === now.getFullYear() ? now.getMonth() : 12; // months before the current one
    for (let m = lastMonth; m >= 1; m--) {
      if (y === fy && m < fm) break;
      const p: WrapPeriod = { kind: 'month', year: y, month: m };
      if (hasActivity(computeWrap(settings, p, now))) out.push(p);
    }
  }
  return out;
}

/** Plain text for sharing a wrap. */
export function shareText(s: WrapStats, name: string): string {
  const lines = [
    `${name ? `${name}'s` : 'My'} ${periodTitle(s.period)} with My Deen Companion${s.inProgress ? ' (so far)' : ''}`,
    `${s.quranDays} days with the Quran`,
    `${s.versesRead.toLocaleString()} verses read · ${s.versesHeard.toLocaleString()} listened`,
  ];
  if (s.topSurahs[0]) lines.push(`Most-read surah: ${s.topSurahs[0].surah.name}`);
  if (s.longestRun > 1) lines.push(`Longest streak: ${s.longestRun} days`);
  if (s.tasbeeh + s.azkar) lines.push(`${(s.tasbeeh + s.azkar).toLocaleString()} dhikr`);
  lines.push(s.persona.title);
  return lines.join('\n');
}
