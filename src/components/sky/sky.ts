import { getDayTimes, type PrayerSettings, type PrayerSlot } from '@/services/prayerTimes';

export type SkyPeriod = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

const at = (slots: PrayerSlot[], name: PrayerSlot['name']) => slots.find((s) => s.name === name)?.time;
const day = (now: Date, n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n, 12);

/** Which sky to paint: the prayer period we are in. Without a location, a rough guess from the clock. */
export function skyPeriod(settings: PrayerSettings, now: Date = new Date()): SkyPeriod {
  const slots = [-1, 0].flatMap((n) => getDayTimes(settings, day(now, n)));
  if (!slots.length) {
    const h = now.getHours();
    return h < 5 ? 'isha' : h < 7 ? 'fajr' : h < 12 ? 'sunrise' : h < 15 ? 'dhuhr' : h < 18 ? 'asr' : h < 19 ? 'maghrib' : 'isha';
  }
  const current = [...slots].reverse().find((s) => s.time.getTime() <= now.getTime());
  return (current?.name.toLowerCase() as SkyPeriod) ?? 'isha';
}

export interface ArcMark {
  label: string;
  time: Date;
  /** 0..1 along the arc */
  at: number;
}

export interface SkyArcModel {
  night: boolean;
  /** 0..1: where the sun or moon is now */
  now: number;
  start: ArcMark;
  end: ArcMark;
  marks: ArcMark[];
}

/**
 * The arc on the hero. By day it is the sun's path from sunrise to Maghrib, with Dhuhr and Asr marked.
 * At night it is the moon's path from Maghrib to Fajr, with Isha and the middle of the night marked
 * (the end of Isha's preferred time in most schools).
 */
export function skyArc(settings: PrayerSettings, now: Date = new Date()): SkyArcModel | null {
  const y = getDayTimes(settings, day(now, -1));
  const t = getDayTimes(settings, day(now, 0));
  const m = getDayTimes(settings, day(now, 1));
  if (!t.length) return null;
  const ms = now.getTime();
  const frac = (a: Date, b: Date, x: Date) => Math.min(Math.max((x.getTime() - a.getTime()) / (b.getTime() - a.getTime()), 0), 1);
  const mark = (label: string, time: Date | undefined, a: Date, b: Date): ArcMark | null =>
    time ? { label, time, at: frac(a, b, time) } : null;

  const sunrise = at(t, 'Sunrise');
  const maghrib = at(t, 'Maghrib');
  if (sunrise && maghrib && ms >= sunrise.getTime() && ms < maghrib.getTime()) {
    return {
      night: false,
      now: frac(sunrise, maghrib, now),
      start: { label: 'Sunrise', time: sunrise, at: 0 },
      end: { label: 'Maghrib', time: maghrib, at: 1 },
      marks: [mark('Dhuhr', at(t, 'Dhuhr'), sunrise, maghrib), mark('Asr', at(t, 'Asr'), sunrise, maghrib)].filter(
        (x): x is ArcMark => !!x
      ),
    };
  }

  // Night: from the Maghrib that started it to the Fajr that ends it
  const before = maghrib && ms >= maghrib.getTime();
  const dusk = before ? maghrib : at(y, 'Maghrib');
  const isha = before ? at(t, 'Isha') : at(y, 'Isha');
  const dawn = before ? at(m, 'Fajr') : at(t, 'Fajr');
  if (!dusk || !dawn) return null;
  const midnight = new Date((dusk.getTime() + dawn.getTime()) / 2);
  // Between Fajr and sunrise the moon has set: show the night as finished
  const nowFrac = ms >= dawn.getTime() ? 1 : frac(dusk, dawn, now);
  return {
    night: true,
    now: nowFrac,
    start: { label: 'Maghrib', time: dusk, at: 0 },
    end: { label: 'Fajr', time: dawn, at: 1 },
    marks: [mark('Isha', isha, dusk, dawn), { label: 'Midnight', time: midnight, at: 0.5 }].filter(
      (x): x is ArcMark => !!x
    ),
  };
}

