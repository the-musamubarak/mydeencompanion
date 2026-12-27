import { useEffect, useRef } from 'react';
import type { UserSettings } from '@/hooks/useLocalStorage';
import { toast } from '@/hooks/use-toast';
import { buildSchedule, isNative, showWebNotification, syncNativeSchedule } from '@/services/notifications';

const FIRED_KEY = 'fired-notifications';
const GRACE_MS = 90_000; // fire if we are at most 90s late (throttled tabs)

function loadFired(): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(FIRED_KEY) || '[]') as string[];
    return new Set(raw);
  } catch {
    return new Set();
  }
}

function saveFired(set: Set<string>) {
  // keep it small: only entries from the last couple of days matter
  const arr = Array.from(set).slice(-200);
  localStorage.setItem(FIRED_KEY, JSON.stringify(arr));
}

function playAdhan(reciter: string) {
  const audio = new Audio(`/audio/adhan-${reciter}.mp3`);
  audio.play().catch((err) => console.warn('Adhan autoplay blocked:', err));
}

/**
 * Single scheduler for adhan, azkar, Quran, streak and tasbeeh reminders.
 * - Native (Capacitor): re-registers upcoming OS notifications whenever settings change or the app opens/resumes.
 * - Web: checks the same schedule while the app is open and shows toast + browser notification.
 */
export function useNotificationScheduler(settings: UserSettings) {
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Only the fields that influence the schedule should retrigger syncing.
  const scheduleSignature = JSON.stringify([
    settings.prayerNotifications, // set when notifications are allowed (first-run setup), so the schedule is made at once
    settings.adhanNotificationsEnabled,
    settings.adhanReciter, // the adhan heard is part of the notification
    settings.adhanOnSilent,
    settings.disabledAdhanPrayers,
    settings.calculationMethod,
    settings.asrMadhab,
    settings.highLatitudeRule,
    settings.prayerAdjustments,
    settings.cachedLocation?.lat,
    settings.cachedLocation?.lng,
    settings.azkarReminderEnabled,
    settings.morningAzkarTime,
    settings.eveningAzkarTime,
    settings.quranReminderEnabled,
    settings.quranReminderTime,
    settings.streakReminderEnabled,
    settings.streakReminderTime,
    settings.lastReadDate, // reading today cancels tonight's streak reminder
    settings.tasbeehReminderEnabled,
    settings.tasbeehReminderInterval,
  ]);

  // Native: keep OS schedule fresh
  useEffect(() => {
    if (!isNative()) return;
    const sync = () => syncNativeSchedule(settingsRef.current).catch((e) => console.error('Notification sync failed', e));
    const t = setTimeout(sync, 400);
    const onVisible = () => document.visibilityState === 'visible' && sync();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(t);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [scheduleSignature]);

  // Web: fire due items while the app is open
  useEffect(() => {
    if (isNative()) return;
    const fired = loadFired();

    const tick = () => {
      const now = Date.now();
      // Include yesterday's late items by building from a slightly earlier moment
      const items = buildSchedule(settingsRef.current, new Date(now - GRACE_MS));
      for (const item of items) {
        const age = now - item.at.getTime();
        if (age < 0 || age > GRACE_MS || fired.has(item.key)) continue;
        fired.add(item.key);
        saveFired(fired);
        toast({ title: item.title, description: item.body, duration: item.category === 'prayer' ? 15000 : 10000 });
        showWebNotification(item);
        if (item.category === 'prayer') playAdhan(settingsRef.current.adhanReciter || 'mishary');
      }
    };

    tick();
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, [scheduleSignature]);
}
