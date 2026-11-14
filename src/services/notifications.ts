// Unified notification service: native local notifications (Capacitor) with a web fallback.
// One schedule builder feeds both paths so adhan, azkar, Quran and tasbeeh reminders behave identically.
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Coordinates, PrayerTimes, CalculationMethod } from 'adhan';
import type { UserSettings } from '@/hooks/useLocalStorage';

export type NotificationCategory = 'prayer' | 'azkar' | 'quran' | 'tasbeeh';

export interface ScheduledItem {
  key: string; // stable id, e.g. "prayer-2026-11-13-Fajr"
  id: number; // numeric id for native
  category: NotificationCategory;
  title: string;
  body: string;
  at: Date;
}

export const isNative = () => Capacitor.isNativePlatform();

export const PRAYER_ARABIC: Record<string, string> = {
  Fajr: 'الفجر',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

const TASBEEH_PHRASES = [
  { ar: 'سُبْحَانَ اللَّهِ', en: 'Glory be to Allah' },
  { ar: 'الْحَمْدُ لِلَّهِ', en: 'Praise be to Allah' },
  { ar: 'اللَّهُ أَكْبَرُ', en: 'Allah is the Greatest' },
  { ar: 'أَسْتَغْفِرُ اللَّهَ', en: 'I seek forgiveness from Allah' },
  { ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ', en: 'There is no god but Allah' },
  { ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', en: 'O Allah, send blessings upon Muhammad' },
];

const CALC_METHODS: Record<string, () => ReturnType<typeof CalculationMethod.MuslimWorldLeague>> = {
  MuslimWorldLeague: CalculationMethod.MuslimWorldLeague,
  Egyptian: CalculationMethod.Egyptian,
  Karachi: CalculationMethod.Karachi,
  UmmAlQura: CalculationMethod.UmmAlQura,
  Dubai: CalculationMethod.Dubai,
  Qatar: CalculationMethod.Qatar,
  Kuwait: CalculationMethod.Kuwait,
  MoonsightingCommittee: CalculationMethod.MoonsightingCommittee,
  Singapore: CalculationMethod.Singapore,
  Turkey: CalculationMethod.Turkey,
  Tehran: CalculationMethod.Tehran,
  NorthAmerica: CalculationMethod.NorthAmerica,
};

const pad = (n: number) => n.toString().padStart(2, '0');
export const localDateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function atTime(day: Date, hhmm: string): Date | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || '');
  if (!m) return null;
  const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Number(m[1]), Number(m[2]), 0, 0);
  return isNaN(d.getTime()) ? null : d;
}

export function getPrayerTimesForDay(settings: UserSettings, day: Date) {
  const loc = settings.cachedLocation;
  if (!loc) return [];
  const params = (CALC_METHODS[settings.calculationMethod] || CalculationMethod.MuslimWorldLeague)();
  const pt = new PrayerTimes(new Coordinates(loc.lat, loc.lng), day, params);
  return [
    { name: 'Fajr', time: pt.fajr },
    { name: 'Dhuhr', time: pt.dhuhr },
    { name: 'Asr', time: pt.asr },
    { name: 'Maghrib', time: pt.maghrib },
    { name: 'Isha', time: pt.isha },
  ];
}

// Native OSes cap pending notifications (iOS: 64), so only the nearest ones are scheduled
// and the list is rebuilt on every app open / settings change.
const MAX_PENDING = 60;
const DAYS_AHEAD = 3;
const CATEGORY_BASE: Record<NotificationCategory, number> = { prayer: 1, azkar: 2, quran: 3, tasbeeh: 4 };

export function buildSchedule(settings: UserSettings, from: Date = new Date()): ScheduledItem[] {
  const items: ScheduledItem[] = [];
  const todayKey = localDateKey(from);

  for (let offset = 0; offset < DAYS_AHEAD; offset++) {
    const day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
    const dk = localDateKey(day);
    const idBase = (n: number) => CATEGORY_BASE.prayer * 1_000_000 + offset * 1_000 + n;

    if (settings.adhanNotificationsEnabled) {
      getPrayerTimesForDay(settings, day).forEach((p, i) => {
        if (settings.disabledAdhanPrayers?.includes(p.name)) return;
        items.push({
          key: `prayer-${dk}-${p.name}`,
          id: idBase(i),
          category: 'prayer',
          title: `🕌 ${p.name} — ${PRAYER_ARABIC[p.name]}`,
          body: `حان وقت صلاة ${PRAYER_ARABIC[p.name]} • It's time for ${p.name} prayer`,
          at: p.time,
        });
      });
    }

    if (settings.azkarReminderEnabled) {
      const morning = atTime(day, settings.morningAzkarTime);
      const evening = atTime(day, settings.eveningAzkarTime);
      if (morning)
        items.push({
          key: `azkar-${dk}-morning`,
          id: CATEGORY_BASE.azkar * 1_000_000 + offset * 1_000 + 1,
          category: 'azkar',
          title: '☀️ أذكار الصباح • Morning Azkar',
          body: 'Start your day with the remembrance of Allah',
          at: morning,
        });
      if (evening)
        items.push({
          key: `azkar-${dk}-evening`,
          id: CATEGORY_BASE.azkar * 1_000_000 + offset * 1_000 + 2,
          category: 'azkar',
          title: '🌙 أذكار المساء • Evening Azkar',
          body: 'End your day with the remembrance of Allah',
          at: evening,
        });
    }

    if (settings.quranReminderEnabled) {
      const t = atTime(day, settings.quranReminderTime);
      if (t) {
        const readToday = dk === todayKey && settings.lastReadDate === todayKey;
        items.push({
          key: `quran-${dk}`,
          id: CATEGORY_BASE.quran * 1_000_000 + offset * 1_000 + 1,
          category: 'quran',
          title: '📖 القرآن الكريم • Quran',
          body: readToday
            ? 'Continue your Quran journey — اقرأ المزيد'
            : 'Take a moment to read the Quran today — لا تنسَ وردك',
          at: t,
        });
      }
    }

    if (settings.tasbeehReminderEnabled && settings.tasbeehReminderInterval > 0) {
      // Anchored to local midnight so web and native agree; only during waking hours (07:00–22:00).
      const step = Math.max(5, settings.tasbeehReminderInterval);
      let n = 0;
      for (let min = 7 * 60; min <= 22 * 60; min += step) {
        const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, min, 0, 0);
        const phrase = TASBEEH_PHRASES[(offset * 7 + n) % TASBEEH_PHRASES.length];
        items.push({
          key: `tasbeeh-${dk}-${min}`,
          id: CATEGORY_BASE.tasbeeh * 1_000_000 + offset * 1_000 + n,
          category: 'tasbeeh',
          title: phrase.ar,
          body: phrase.en,
          at,
        });
        n++;
      }
    }
  }

  return items
    .filter((i) => i.at.getTime() > from.getTime())
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}

// ---------- Permission ----------

export async function getNotificationPermission(): Promise<'granted' | 'denied' | 'prompt' | 'unsupported'> {
  if (isNative()) {
    const r = await LocalNotifications.checkPermissions();
    return r.display === 'granted' ? 'granted' : r.display === 'denied' ? 'denied' : 'prompt';
  }
  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission === 'default' ? 'prompt' : Notification.permission;
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    if (isNative()) {
      const r = await LocalNotifications.requestPermissions();
      return r.display === 'granted';
    }
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;
    return (await Notification.requestPermission()) === 'granted';
  } catch (e) {
    console.error('Notification permission error', e);
    return false;
  }
}

// ---------- Native scheduling ----------

let channelsReady = false;
async function ensureChannels() {
  if (channelsReady || Capacitor.getPlatform() !== 'android') return;
  const channels: [string, string][] = [
    ['prayer', 'Prayer times'],
    ['azkar', 'Azkar reminders'],
    ['quran', 'Quran reminders'],
    ['tasbeeh', 'Tasbeeh reminders'],
  ];
  for (const [id, name] of channels) {
    await LocalNotifications.createChannel({
      id,
      name,
      importance: id === 'prayer' ? 5 : 4,
      visibility: 1,
      vibration: true,
    });
  }
  channelsReady = true;
}

export async function syncNativeSchedule(settings: UserSettings): Promise<void> {
  if (!isNative()) return;
  const perm = await LocalNotifications.checkPermissions();
  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length) {
    await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
  }
  if (perm.display !== 'granted') return;
  await ensureChannels();
  const items = buildSchedule(settings).slice(0, MAX_PENDING);
  if (!items.length) return;
  await LocalNotifications.schedule({
    notifications: items.map((i) => ({
      id: i.id,
      title: i.title,
      body: i.body,
      channelId: i.category,
      schedule: { at: i.at, allowWhileIdle: true },
      extra: { category: i.category },
    })),
  });
}

// ---------- Web display ----------

export function showWebNotification(item: Pick<ScheduledItem, 'title' | 'body' | 'category'>) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    new Notification(item.title, {
      body: item.body,
      icon: '/app-icon.png',
      tag: item.category,
      requireInteraction: item.category === 'prayer',
    });
  } catch (e) {
    console.error('Notification failed', e);
  }
}

export async function sendTestNotification(): Promise<boolean> {
  const ok = await requestNotificationPermission();
  if (!ok) return false;
  const item = {
    title: '🔔 تجربة الإشعارات • Test notification',
    body: 'Notifications are working. بارك الله فيك',
    category: 'azkar' as NotificationCategory,
  };
  if (isNative()) {
    await ensureChannels();
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 9_999_999,
          title: item.title,
          body: item.body,
          channelId: item.category,
          schedule: { at: new Date(Date.now() + 1500), allowWhileIdle: true },
        },
      ],
    });
  } else {
    showWebNotification(item);
  }
  return true;
}
