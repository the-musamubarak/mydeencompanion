// Unified notification service: native local notifications (Capacitor) with a web fallback.
// One schedule builder feeds both paths so adhan, azkar, Quran and tasbeeh reminders behave identically.
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { getSalahTimes } from '@/services/prayerTimes';
import { effectiveStreak, previousDay } from '@/services/activity';
import type { UserSettings } from '@/hooks/useLocalStorage';

export type NotificationCategory = 'prayer' | 'azkar' | 'quran' | 'streak' | 'tasbeeh';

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

const pad = (n: number) => n.toString().padStart(2, '0');
export const localDateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function atTime(day: Date, hhmm: string): Date | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || '');
  if (!m) return null;
  const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Number(m[1]), Number(m[2]), 0, 0);
  return isNaN(d.getTime()) ? null : d;
}

/** The five prayer times for a day, from the app's single prayer-time engine (see services/prayerTimes.ts). */
export function getPrayerTimesForDay(settings: UserSettings, day: Date) {
  return getSalahTimes(settings, day).map((p) => ({ name: p.name as string, time: p.time }));
}

// Native OSes cap pending notifications (iOS: 64), so only the nearest ones are scheduled
// and the list is rebuilt on every app open / settings change. Prayers come first: a week of adhans (35) always fits,
// so the adhan keeps working for 7 days even if the app is not opened; reminders fill the remaining slots.
const MAX_PENDING = 60;
const MAX_PENDING_ANDROID = 100; // Android allows far more, so a full week of every daily reminder fits
const DAYS_AHEAD = 7;
const CATEGORY_BASE: Record<NotificationCategory, number> = { prayer: 1, azkar: 2, quran: 3, tasbeeh: 4, streak: 5 };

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
          title: `${p.name} — ${PRAYER_ARABIC[p.name]}`,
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
          title: 'أذكار الصباح • Morning Azkar',
          body: 'Start your day with the remembrance of Allah',
          at: morning,
        });
      if (evening)
        items.push({
          key: `azkar-${dk}-evening`,
          id: CATEGORY_BASE.azkar * 1_000_000 + offset * 1_000 + 2,
          category: 'azkar',
          title: 'أذكار المساء • Evening Azkar',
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
          title: 'القرآن الكريم • Quran',
          body: readToday
            ? 'Continue your Quran journey — اقرأ المزيد'
            : 'Take a moment to read the Quran today — لا تنسَ وردك',
          at: t,
        });
      }
    }

    if (settings.streakReminderEnabled) {
      const t = atTime(day, settings.streakReminderTime);
      // Nothing to protect once today's reading is done; the schedule is rebuilt as soon as a verse is read.
      if (t && settings.lastReadDate !== dk) {
        // The streak is only still alive on this day if the day before it was read.
        const streak = settings.lastReadDate === previousDay(dk) ? effectiveStreak(settings, from) : 0;
        items.push({
          key: `streak-${dk}`,
          id: CATEGORY_BASE.streak * 1_000_000 + offset * 1_000 + 1,
          category: 'streak',
          title: streak > 0 ? `Keep your ${streak}-day Quran streak` : 'Start a Quran streak today',
          body:
            streak > 0
              ? 'You have not recited yet today. Read or listen to one verse before midnight to keep it going.'
              : 'Read or listen to one verse before midnight to begin.',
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

/** Keep every prayer, then the daily reminders, then the frequent tasbeeh ones, up to `max`; returned in time order. */
export function pickForDevice(items: ScheduledItem[], max = MAX_PENDING): ScheduledItem[] {
  const prayers = items.filter((i) => i.category === 'prayer').slice(0, max);
  const daily = items.filter((i) => i.category !== 'prayer' && i.category !== 'tasbeeh');
  const tasbeeh = items.filter((i) => i.category === 'tasbeeh');
  const others = [...daily, ...tasbeeh].slice(0, Math.max(0, max - prayers.length));
  return [...prayers, ...others].sort((a, b) => a.at.getTime() - b.at.getTime());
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

type AdhanReciter = UserSettings['adhanReciter'];
const ADHAN_NAMES: Record<AdhanReciter, string> = { mishary: 'Mishary Rashid', makkah: 'Makkah', madinah: 'Madinah' };
const REMINDER_SOUND = 'reminder_chime.mp3';

// Android fixes a channel's sound when the channel is created, so each adhan voice has its own channel, and changing
// a sound means a new id. Sound files live in android/app/src/main/res/raw.
const adhanChannel = (reciter: AdhanReciter) => `adhan_${reciter}`;
// Channels from before version 3.0, which had no sound of their own.
const RETIRED_CHANNELS = ['prayer', 'azkar', 'quran'];

/** The channel and sound a notification uses (`sound` covers Android 7, which has no channels). */
export function soundFor(category: NotificationCategory, reciter: AdhanReciter = 'mishary'): { channelId: string; sound?: string } {
  if (category === 'prayer') return { channelId: adhanChannel(reciter), sound: `adhan_${reciter}.mp3` };
  if (category === 'tasbeeh') return { channelId: 'tasbeeh' };
  return { channelId: `${category}_chime`, sound: REMINDER_SOUND };
}

let channelsReadyFor: AdhanReciter | null = null;
async function ensureChannels(reciter: AdhanReciter = 'mishary') {
  if (channelsReadyFor === reciter || Capacitor.getPlatform() !== 'android') return;
  const channels: [NotificationCategory, string][] = [
    ['prayer', `Adhan (${ADHAN_NAMES[reciter]})`],
    ['azkar', 'Azkar reminders'],
    ['quran', 'Quran reminders'],
    ['streak', 'Streak reminders'],
    ['tasbeeh', 'Tasbeeh reminders'],
  ];
  for (const [category, name] of channels) {
    const { channelId, sound } = soundFor(category, reciter);
    await LocalNotifications.createChannel({
      id: channelId,
      name,
      importance: category === 'prayer' ? 5 : 4,
      visibility: 1,
      vibration: true,
      ...(sound ? { sound } : {}),
    });
  }
  // Leave only the channels in use in the phone's notification settings
  const unused = (Object.keys(ADHAN_NAMES) as AdhanReciter[]).filter((r) => r !== reciter).map(adhanChannel);
  for (const id of [...RETIRED_CHANNELS, ...unused]) await LocalNotifications.deleteChannel({ id }).catch(() => {});
  channelsReadyFor = reciter;
}

export async function syncNativeSchedule(settings: UserSettings): Promise<void> {
  if (!isNative()) return;
  const perm = await LocalNotifications.checkPermissions();
  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length) {
    await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
  }
  if (perm.display !== 'granted') return;
  await ensureChannels(settings.adhanReciter);
  const items = pickForDevice(buildSchedule(settings), Capacitor.getPlatform() === 'android' ? MAX_PENDING_ANDROID : MAX_PENDING);
  if (!items.length) return;
  // Background syncs never prompt. Without the exact-alarm permission Android may deliver an adhan minutes late,
  // so prayers use exact alarms when allowed; reminders do not need to be exact.
  const exact = await exactAlarmsAllowed();
  await LocalNotifications.schedule({
    notifications: items.map((i) => ({
      id: i.id,
      title: i.title,
      body: i.body,
      ...soundFor(i.category, settings.adhanReciter),
      schedule: { at: i.at, allowWhileIdle: true },
      isExactNotification: i.category === 'prayer' && exact,
      extra: { category: i.category },
    })),
  });
}

/** Whether Android lets the app ring at the exact minute ("Alarms & reminders"). Always true elsewhere. */
export async function exactAlarmsAllowed(): Promise<boolean> {
  if (Capacitor.getPlatform() !== 'android') return true;
  try {
    return (await LocalNotifications.checkExactNotificationSetting()).exact_alarm === 'granted';
  } catch {
    return false;
  }
}

/**
 * Asks for exact alarms (opens the system "Alarms & reminders" screen) when not yet allowed.
 * Call only from a user action, such as turning the adhan on.
 */
export async function requestExactAlarms(): Promise<boolean> {
  if (await exactAlarmsAllowed()) return true;
  try {
    return (await LocalNotifications.changeExactNotificationSetting()).exact_alarm === 'granted';
  } catch {
    return false;
  }
}

// ---------- Web display ----------

export function showWebNotification(item: Pick<ScheduledItem, 'title' | 'body' | 'category'>) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    new Notification(item.title, {
      body: item.body,
      icon: '/icon-192.png',
      tag: item.category,
      requireInteraction: item.category === 'prayer',
    });
  } catch (e) {
    console.error('Notification failed', e);
  }
}

/** A real notification with its real sound: the reminder chime, or the chosen adhan. */
export async function sendTestNotification(kind: 'reminder' | 'adhan' = 'reminder', reciter: AdhanReciter = 'mishary'): Promise<boolean> {
  const ok = await requestNotificationPermission();
  if (!ok) return false;
  const item =
    kind === 'adhan'
      ? { title: 'Test adhan', body: 'This is how the adhan will sound. Swipe it away to stop.', category: 'prayer' as NotificationCategory }
      : { title: 'تجربة الإشعارات • Test notification', body: 'Notifications are working. بارك الله فيك', category: 'azkar' as NotificationCategory };
  if (isNative()) {
    await ensureChannels(reciter);
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 9_999_999,
          title: item.title,
          body: item.body,
          ...soundFor(item.category, reciter),
          schedule: { at: new Date(Date.now() + 1500), allowWhileIdle: true },
        },
      ],
    });
  } else {
    showWebNotification(item);
  }
  return true;
}
