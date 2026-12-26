/**
 * The one prayer-time engine for the whole app: the Prayer Times page, Home, notifications and widgets all call it,
 * so they always show the same minute. Calculated on the device with the `adhan` library (works offline).
 *
 * Every time is a real Date (an instant), displayed in the phone's time zone. Comparing instants keeps the countdown
 * right even when the location's clock differs from the phone's.
 */
import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PolarCircleResolution,
  PrayerTimes,
} from 'adhan';
import type { UserSettings } from '@/hooks/useLocalStorage';

export type PrayerName = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
export type AsrMadhab = 'standard' | 'hanafi';
export type HighLatitudeSetting = 'auto' | 'middleOfTheNight' | 'seventhOfTheNight' | 'twilightAngle';
export type PrayerAdjustments = Partial<Record<PrayerName, number>>;

export interface PrayerSlot {
  name: PrayerName;
  time: Date;
}

export const PRAYER_NAMES: PrayerName[] = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
/** The five obligatory prayers (no Sunrise). */
export const SALAH_NAMES: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const PRAYER_ARABIC_NAMES: Record<PrayerName, string> = {
  Fajr: 'الفجر',
  Sunrise: 'الشروق',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

export const CALCULATION_METHODS: Record<string, { name: string; params: () => CalculationParameters }> = {
  MuslimWorldLeague: { name: 'Muslim World League', params: CalculationMethod.MuslimWorldLeague },
  Egyptian: { name: 'Egyptian General Authority', params: CalculationMethod.Egyptian },
  Karachi: { name: 'University of Islamic Sciences, Karachi', params: CalculationMethod.Karachi },
  UmmAlQura: { name: 'Umm Al-Qura University, Makkah', params: CalculationMethod.UmmAlQura },
  Dubai: { name: 'Dubai', params: CalculationMethod.Dubai },
  MoonsightingCommittee: { name: 'Moonsighting Committee', params: CalculationMethod.MoonsightingCommittee },
  NorthAmerica: { name: 'Islamic Society of North America', params: CalculationMethod.NorthAmerica },
  Kuwait: { name: 'Kuwait', params: CalculationMethod.Kuwait },
  Qatar: { name: 'Qatar', params: CalculationMethod.Qatar },
  Singapore: { name: 'Singapore', params: CalculationMethod.Singapore },
  Tehran: { name: 'Institute of Geophysics, Tehran', params: CalculationMethod.Tehran },
  Turkey: { name: 'Diyanet İşleri Başkanlığı, Turkey', params: CalculationMethod.Turkey },
};

/** Largest manual adjustment allowed per prayer, in minutes. */
export const MAX_ADJUSTMENT = 30;

export type PrayerSettings = Pick<
  UserSettings,
  'cachedLocation' | 'calculationMethod' | 'asrMadhab' | 'highLatitudeRule' | 'prayerAdjustments'
>;

const clampAdjustment = (n: unknown) => {
  const v = Math.round(Number(n) || 0);
  return Math.max(-MAX_ADJUSTMENT, Math.min(MAX_ADJUSTMENT, v));
};

export function calculationParams(settings: PrayerSettings, coordinates: Coordinates): CalculationParameters {
  const params = (CALCULATION_METHODS[settings.calculationMethod] ?? CALCULATION_METHODS.MuslimWorldLeague).params();
  params.madhab = settings.asrMadhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;

  const rule = settings.highLatitudeRule ?? 'auto';
  params.highLatitudeRule =
    rule === 'middleOfTheNight'
      ? HighLatitudeRule.MiddleOfTheNight
      : rule === 'seventhOfTheNight'
        ? HighLatitudeRule.SeventhOfTheNight
        : rule === 'twilightAngle'
          ? HighLatitudeRule.TwilightAngle
          : HighLatitudeRule.recommended(coordinates);
  // Inside the polar circles some days have no sunrise or sunset; use the nearest day that has them.
  params.polarCircleResolution = PolarCircleResolution.AqrabYaum;

  const adj = settings.prayerAdjustments ?? {};
  params.adjustments = {
    fajr: clampAdjustment(adj.Fajr),
    sunrise: clampAdjustment(adj.Sunrise),
    dhuhr: clampAdjustment(adj.Dhuhr),
    asr: clampAdjustment(adj.Asr),
    maghrib: clampAdjustment(adj.Maghrib),
    isha: clampAdjustment(adj.Isha),
  };
  return params;
}

/** All six times (with Sunrise) for the calendar day that contains `day`, in the phone's time zone. */
export function getDayTimes(settings: PrayerSettings, day: Date = new Date()): PrayerSlot[] {
  const loc = settings.cachedLocation;
  if (!loc) return [];
  const coordinates = new Coordinates(loc.lat, loc.lng);
  // adhan reads the calendar date from the local Y/M/D of this Date.
  const date = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12);
  const pt = new PrayerTimes(coordinates, date, calculationParams(settings, coordinates));
  const slots: PrayerSlot[] = [
    { name: 'Fajr', time: pt.fajr },
    { name: 'Sunrise', time: pt.sunrise },
    { name: 'Dhuhr', time: pt.dhuhr },
    { name: 'Asr', time: pt.asr },
    { name: 'Maghrib', time: pt.maghrib },
    { name: 'Isha', time: pt.isha },
  ];
  return slots.filter((s) => s.time instanceof Date && !isNaN(s.time.getTime()));
}

/** The five prayers (no Sunrise) for a day. */
export function getSalahTimes(settings: PrayerSettings, day: Date = new Date()): PrayerSlot[] {
  return getDayTimes(settings, day).filter((s) => s.name !== 'Sunrise');
}

const shiftDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);

/**
 * The next time after `now` (Sunrise included only when `includeSunrise`), looking into tomorrow after Isha,
 * and the one before it (the current period).
 */
export function getNextAndCurrent(
  settings: PrayerSettings,
  now: Date = new Date(),
  includeSunrise = false
): { next: PrayerSlot | null; current: PrayerSlot | null } {
  const pick = (slots: PrayerSlot[]) => (includeSunrise ? slots : slots.filter((s) => s.name !== 'Sunrise'));
  const slots = [-1, 0, 1].flatMap((n) => pick(getDayTimes(settings, shiftDays(now, n))));
  const t = now.getTime();
  const idx = slots.findIndex((s) => s.time.getTime() > t);
  if (idx < 0) return { next: null, current: slots[slots.length - 1] ?? null };
  return { next: slots[idx], current: idx > 0 ? slots[idx - 1] : null };
}

/** "1 h 12 min", "12 min", "45 s" — the time left until `target`. */
export function formatRemaining(target: Date, now: Date = new Date()): string {
  const totalSeconds = Math.max(0, Math.round((target.getTime() - now.getTime()) / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h} h ${m} min`;
  if (m > 0) return `${m} min`;
  return `${s} s`;
}

/** Clock time in the phone's locale, e.g. "4:08 PM" or "16:08". */
export function formatPrayerClock(time: Date): string {
  return time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
