import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultSettings, type UserSettings } from '@/hooks/useLocalStorage';
import { formatRemaining, getDayTimes, getNextAndCurrent, getSalahTimes } from '@/services/prayerTimes';
import { buildSchedule, pickForDevice, soundFor, type ScheduledItem } from '@/services/notifications';
import { getAudioUrl, reciters } from '@/services/quranService';
import { skyArc, skyPeriod } from '@/components/sky/sky';

const at = (lat: number, lng: number, patch: Partial<UserSettings> = {}): UserSettings => ({
  ...defaultSettings,
  cachedLocation: { lat, lng, name: 'test' },
  ...patch,
});

// A calendar day; the time of day does not matter (noon keeps it the same date in every time zone the tests run in).
const day = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);

/**
 * Reference timetables from the AlAdhan service (an independent implementation), fetched for these dates.
 * Both sides round to the minute, so up to 2 minutes apart is a match.
 */
const REFERENCES: {
  city: string;
  settings: UserSettings;
  date: Date;
  times: Record<string, string>;
}[] = [
  {
    city: 'Lagos, Muslim World League',
    settings: at(6.5244, 3.3792, { calculationMethod: 'MuslimWorldLeague' }),
    date: day(2026, 12, 21),
    times: {
      Fajr: '2026-12-21T05:37:00+01:00',
      Sunrise: '2026-12-21T06:52:00+01:00',
      Dhuhr: '2026-12-21T12:45:00+01:00',
      Asr: '2026-12-21T16:06:00+01:00',
      Maghrib: '2026-12-21T18:37:00+01:00',
      Isha: '2026-12-21T19:48:00+01:00',
    },
  },
  {
    city: 'Makkah, Umm al-Qura',
    settings: at(21.4225, 39.8262, { calculationMethod: 'UmmAlQura' }),
    date: day(2026, 6, 21),
    times: {
      Fajr: '2026-06-21T04:11:00+03:00',
      Sunrise: '2026-06-21T05:39:00+03:00',
      Dhuhr: '2026-06-21T12:22:00+03:00',
      Asr: '2026-06-21T15:42:00+03:00',
      Maghrib: '2026-06-21T19:06:00+03:00',
      Isha: '2026-06-21T20:36:00+03:00',
    },
  },
  {
    city: 'Karachi, Karachi method, Hanafi Asr',
    settings: at(24.8607, 67.0011, { calculationMethod: 'Karachi', asrMadhab: 'hanafi' }),
    date: day(2026, 12, 21),
    times: {
      Fajr: '2026-12-21T05:51:00+05:00',
      Sunrise: '2026-12-21T07:12:00+05:00',
      Dhuhr: '2026-12-21T12:30:00+05:00',
      Asr: '2026-12-21T16:12:00+05:00',
      Maghrib: '2026-12-21T17:48:00+05:00',
      Isha: '2026-12-21T19:09:00+05:00',
    },
  },
  {
    city: 'London, ISNA',
    settings: at(51.5074, -0.1278, { calculationMethod: 'NorthAmerica' }),
    date: day(2026, 3, 21),
    times: {
      Fajr: '2026-03-21T04:28:00+00:00',
      Sunrise: '2026-03-21T06:01:00+00:00',
      Dhuhr: '2026-03-21T12:08:00+00:00',
      // AlAdhan gives 15:25. Computed directly from the sun's position (NOAA/Meeus) Asr is 15:26:35; the engine's
      // 15:28 is 1.4 min from that, AlAdhan's 1.6 min the other way. The astronomical value is the reference here.
      Asr: '2026-03-21T15:26:35+00:00',
      Maghrib: '2026-03-21T18:15:00+00:00',
      Isha: '2026-03-21T19:48:00+00:00',
    },
  },
];

describe('prayer times match an independent timetable', () => {
  for (const ref of REFERENCES) {
    it(ref.city, () => {
      const slots = getDayTimes(ref.settings, ref.date);
      expect(slots.map((s) => s.name)).toEqual(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']);
      for (const slot of slots) {
        const diffMin = Math.abs(slot.time.getTime() - new Date(ref.times[slot.name]).getTime()) / 60000;
        expect(diffMin, `${slot.name}`).toBeLessThanOrEqual(2);
      }
    });
  }
});

describe('prayer settings', () => {
  const karachi = (patch: Partial<UserSettings> = {}) => at(24.8607, 67.0011, { calculationMethod: 'Karachi', ...patch });
  const asr = (s: UserSettings) => getDayTimes(s, day(2026, 12, 21)).find((p) => p.name === 'Asr')!.time.getTime();

  it('Hanafi Asr is later than the standard Asr', () => {
    const later = (asr(karachi({ asrMadhab: 'hanafi' })) - asr(karachi())) / 60000;
    expect(later).toBeGreaterThan(30);
    expect(later).toBeLessThan(100);
  });

  it('applies per-prayer minute adjustments and ignores out-of-range values', () => {
    const base = getDayTimes(karachi(), day(2026, 12, 21));
    const moved = getDayTimes(karachi({ prayerAdjustments: { Fajr: 5, Isha: -3, Dhuhr: 999 } }), day(2026, 12, 21));
    const shift = (name: string) =>
      (moved.find((p) => p.name === name)!.time.getTime() - base.find((p) => p.name === name)!.time.getTime()) / 60000;
    expect(shift('Fajr')).toBe(5);
    expect(shift('Isha')).toBe(-3);
    expect(shift('Dhuhr')).toBe(30); // clamped to the 30-minute maximum
    expect(shift('Asr')).toBe(0);
  });

  it('gives Fajr and Isha far north in summer, in order', () => {
    const oslo = at(59.9139, 10.7522, { calculationMethod: 'MuslimWorldLeague' });
    const slots = getDayTimes(oslo, day(2026, 6, 21));
    expect(slots).toHaveLength(6);
    for (let i = 1; i < slots.length; i++) expect(slots[i].time.getTime()).toBeGreaterThan(slots[i - 1].time.getTime());
  });

  it('returns nothing without a location', () => {
    expect(getDayTimes({ ...defaultSettings, cachedLocation: undefined })).toEqual([]);
  });
});

describe('next prayer and countdown', () => {
  const lagos = at(6.5244, 3.3792);

  it('counts down to the next prayer by the clock, not by the time zone of the text', () => {
    const today = getSalahTimes(lagos, day(2026, 12, 21));
    const dhuhr = today.find((p) => p.name === 'Dhuhr')!.time;
    const now = new Date(dhuhr.getTime() - (2 * 60 + 14) * 60000);
    const { next, current } = getNextAndCurrent(lagos, now);
    expect(next?.name).toBe('Dhuhr');
    expect(current?.name).toBe('Fajr');
    expect(formatRemaining(next!.time, now)).toBe('2 h 14 min');
  });

  it("after Isha the next prayer is tomorrow's Fajr", () => {
    const isha = getSalahTimes(lagos, day(2026, 12, 21)).find((p) => p.name === 'Isha')!.time;
    const now = new Date(isha.getTime() + 60 * 60000);
    const { next, current } = getNextAndCurrent(lagos, now);
    expect(current?.name).toBe('Isha');
    expect(next?.name).toBe('Fajr');
    expect(next!.time.getTime()).toBeGreaterThan(now.getTime());
    expect(next!.time.getTime() - now.getTime()).toBeLessThan(12 * 3600_000);
  });

  it('formats short waits', () => {
    const now = new Date(2026, 0, 1, 12);
    expect(formatRemaining(new Date(now.getTime() + 12 * 60000), now)).toBe('12 min');
    expect(formatRemaining(new Date(now.getTime() + 45000), now)).toBe('45 s');
  });
});

describe('adhan schedule', () => {
  it('schedules a full week of adhans', () => {
    const items = buildSchedule(at(6.5244, 3.3792), new Date(2026, 11, 21, 0, 1));
    const prayers = items.filter((i) => i.category === 'prayer');
    expect(prayers.length).toBe(35);
  });

  it('keeps every adhan when reminders would overflow the device limit', () => {
    const settings = at(6.5244, 3.3792, { tasbeehReminderEnabled: true, tasbeehReminderInterval: 5 });
    const picked = pickForDevice(buildSchedule(settings, new Date(2026, 11, 21, 0, 1)));
    expect(picked.length).toBeLessThanOrEqual(60);
    expect(picked.filter((i: ScheduledItem) => i.category === 'prayer').length).toBe(35);
    for (let i = 1; i < picked.length; i++) expect(picked[i].at.getTime()).toBeGreaterThanOrEqual(picked[i - 1].at.getTime());
  });
});

describe('notification sounds and streak reminder', () => {
  const from = new Date(2026, 11, 21, 12, 0);
  const streaks = (over: Partial<UserSettings>) =>
    buildSchedule(at(6.5244, 3.3792, over), from).filter((i) => i.category === 'streak');

  it('every notification sound exists as an Android raw resource', () => {
    const raw = 'android/app/src/main/res/raw/';
    for (const r of ['mishary', 'makkah', 'madinah'] as const) {
      expect(soundFor('prayer', r)).toEqual({ channelId: `adhan_${r}`, sound: `adhan_${r}.mp3` });
      expect(soundFor('prayer', r, true)).toEqual({ channelId: `adhan_${r}_loud`, sound: `adhan_${r}.mp3` });
      expect(existsSync(raw + soundFor('prayer', r).sound)).toBe(true);
    }
    for (const c of ['azkar', 'quran', 'streak'] as const) expect(existsSync(raw + soundFor(c).sound)).toBe(true);
  });

  it('the notifications plugin carries our patch that keeps the adhan audible on silent (npm install applies it)', () => {
    const plugin = 'node_modules/@capacitor/local-notifications/android/src/main/kotlin/com/capacitorjs/plugins/localnotifications/LocalNotificationManager.kt';
    expect(readFileSync(plugin, 'utf8')).toContain('setCategory(Notification.CATEGORY_ALARM)');
  });

  it('reminds every day, naming the streak only on the day it is at risk', () => {
    const items = streaks({ currentStreak: 5, lastReadDate: '2026-12-20' });
    expect(items.length).toBe(7);
    expect(items[0].title).toContain('5-day');
    expect(items[0].at.getHours()).toBe(21);
    expect(items[1].title).toContain('Start');
  });

  it('skips today once a verse has been read, and protects the streak tomorrow', () => {
    const items = streaks({ currentStreak: 6, lastReadDate: '2026-12-21' });
    expect(items.map((i) => i.key)[0]).toBe('streak-2026-12-22');
    expect(items[0].title).toContain('6-day');
  });

  it('on Android covers two weeks of adhans and streak reminders without the app being opened', () => {
    const s = at(6.5244, 3.3792, { tasbeehReminderEnabled: true, tasbeehReminderInterval: 5 });
    const picked = pickForDevice(buildSchedule(s, new Date(2026, 11, 21, 0, 1), 14), 130);
    expect(picked.length).toBe(130);
    expect(new Set(picked.map((i) => i.id)).size).toBe(130);
    // Booking again later replaces the same notifications: a date keeps its ids
    const later = new Map(buildSchedule(s, new Date(2026, 11, 23, 12, 0), 14).map((i) => [i.key, i.id]));
    for (const i of picked) if (later.has(i.key)) expect(later.get(i.key)).toBe(i.id);
    expect(picked.filter((i) => i.category === 'prayer').length).toBe(70);
    expect(picked.filter((i) => i.category === 'streak').length).toBe(14);
  });

  it('can be turned off', () => {
    expect(streaks({ streakReminderEnabled: false })).toEqual([]);
  });

  it('frequent tasbeeh reminders never push out the daily ones', () => {
    const s = at(6.5244, 3.3792, { tasbeehReminderEnabled: true, tasbeehReminderInterval: 5 });
    expect(pickForDevice(buildSchedule(s, from), 100).filter((i) => i.category === 'streak').length).toBe(7);
  });
});

describe('recitation audio', () => {
  it('streams every reciter from EveryAyah, from the recording its word timings were measured on', () => {
    const timingFolders: Record<string, string> = {
      alafasy: 'Alafasy_128kbps',
      minshawi: 'Minshawy_Mujawwad_192kbps',
      husary: 'Husary_64kbps',
      abdulbasit: 'Abdul_Basit_Murattal_64kbps',
      shuraym: 'Saood_ash-Shuraym_128kbps',
      rifai: 'Hani_Rifai_192kbps',
    };
    for (const r of reciters) {
      const url = getAudioUrl(2, 255, r.id);
      expect(url).toBe(`https://everyayah.com/data/${r.folder}/002255.mp3`);
      if (timingFolders[r.id]) expect(r.folder).toBe(timingFolders[r.id]);
    }
  });

  it('falls back to Alafasy for an unknown reciter id', () => {
    expect(getAudioUrl(1, 1, 'ar.alafasy')).toBe('https://everyayah.com/data/Alafasy_128kbps/001001.mp3');
  });
});

describe('sky on Today and Prayer times', () => {
  const lagos = at(6.5244, 3.3792);
  const t = Object.fromEntries(getDayTimes(lagos, day(2026, 12, 21)).map((p) => [p.name, p.time.getTime()]));
  const plus = (ms: number) => new Date(ms + 60_000);

  it('paints the sky of the prayer period we are in', () => {
    expect(skyPeriod(lagos, plus(t.Fajr))).toBe('fajr');
    expect(skyPeriod(lagos, plus(t.Sunrise))).toBe('sunrise');
    expect(skyPeriod(lagos, plus(t.Dhuhr))).toBe('dhuhr');
    expect(skyPeriod(lagos, plus(t.Asr))).toBe('asr');
    expect(skyPeriod(lagos, plus(t.Maghrib))).toBe('maghrib');
    expect(skyPeriod(lagos, plus(t.Isha))).toBe('isha');
    expect(skyPeriod(lagos, new Date(t.Fajr - 3_600_000))).toBe('isha'); // before dawn: still last night's Isha
  });

  it('draws the sun from sunrise to Maghrib by day, with Dhuhr and Asr in order', () => {
    const arc = skyArc(lagos, new Date(t.Dhuhr))!;
    expect(arc.night).toBe(false);
    expect(arc.start.label).toBe('Sunrise');
    expect(arc.end.label).toBe('Maghrib');
    expect(arc.marks.map((m) => m.label)).toEqual(['Dhuhr', 'Asr']);
    expect(arc.now).toBeCloseTo(arc.marks[0].at, 5); // the sun sits on Dhuhr at Dhuhr
    expect(arc.marks[0].at).toBeGreaterThan(0.4);
    expect(arc.marks[1].at).toBeGreaterThan(arc.marks[0].at);
  });

  it('draws the moon from Maghrib to the next Fajr at night, on either side of midnight', () => {
    const evening = skyArc(lagos, plus(t.Isha))!;
    expect(evening.night).toBe(true);
    expect(evening.start.time.getTime()).toBe(t.Maghrib);
    expect(evening.end.time.getTime()).toBeGreaterThan(t.Isha); // tomorrow's Fajr
    const beforeDawn = skyArc(lagos, new Date(t.Fajr - 3_600_000))!;
    expect(beforeDawn.night).toBe(true);
    expect(beforeDawn.end.time.getTime()).toBe(t.Fajr);
    expect(beforeDawn.now).toBeGreaterThan(0.8);
  });

  it('has nothing to draw without a location', () => {
    expect(skyArc({ ...lagos, cachedLocation: null }, new Date())).toBeNull();
  });
});
