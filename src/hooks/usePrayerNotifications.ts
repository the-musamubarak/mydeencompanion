import { useEffect, useRef, useCallback } from 'react';
import { UserSettings } from '@/hooks/useLocalStorage';
import { Coordinates, PrayerTimes, CalculationMethod } from 'adhan';

interface PrayerTime {
  name: string;
  time: Date;
  arabicName: string;
}

const PRAYER_NAMES: Record<string, string> = {
  Fajr: 'الفجر',
  Sunrise: 'الشروق',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

// Get calculation method from string
function getCalculationMethod(method: string) {
  const methods: Record<string, () => ReturnType<typeof CalculationMethod.MuslimWorldLeague>> = {
    MuslimWorldLeague: () => CalculationMethod.MuslimWorldLeague(),
    Egyptian: () => CalculationMethod.Egyptian(),
    Karachi: () => CalculationMethod.Karachi(),
    UmmAlQura: () => CalculationMethod.UmmAlQura(),
    Dubai: () => CalculationMethod.Dubai(),
    Qatar: () => CalculationMethod.Qatar(),
    Kuwait: () => CalculationMethod.Kuwait(),
    MoonsightingCommittee: () => CalculationMethod.MoonsightingCommittee(),
    Singapore: () => CalculationMethod.Singapore(),
    Turkey: () => CalculationMethod.Turkey(),
    Tehran: () => CalculationMethod.Tehran(),
    NorthAmerica: () => CalculationMethod.NorthAmerica(),
  };
  return methods[method]?.() || CalculationMethod.MuslimWorldLeague();
}

// Play Adhan audio
function playAdhan(reciter: 'mishary' | 'makkah' | 'madinah'): void {
  const audio = new Audio(`/audio/adhan-${reciter}.mp3`);
  audio.play().catch(err => console.error('Failed to play Adhan:', err));
}

// Show notification
function showPrayerNotification(prayerName: string, arabicName: string): void {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(`${prayerName} Prayer Time`, {
      body: `${arabicName} - It's time for ${prayerName} prayer`,
      icon: '/app-icon.png',
      tag: `adhan-${prayerName}`,
      requireInteraction: true,
    });
  }
}

interface UsePrayerNotificationsProps {
  settings: UserSettings;
}

export function usePrayerNotifications({ settings }: UsePrayerNotificationsProps) {
  const checkIntervalRef = useRef<ReturnType<typeof window.setInterval> | null>(null);
  const notifiedPrayersRef = useRef<Set<string>>(new Set());
  const lastDateRef = useRef<string>('');

  const getPrayerTimes = useCallback((): PrayerTime[] => {
    const location = settings.cachedLocation;
    if (!location) return [];

    const coords = new Coordinates(location.lat, location.lng);
    const params = getCalculationMethod(settings.calculationMethod || 'MuslimWorldLeague');
    const date = new Date();
    const prayerTimes = new PrayerTimes(coords, date, params);

    return [
      { name: 'Fajr', time: prayerTimes.fajr, arabicName: PRAYER_NAMES.Fajr },
      { name: 'Dhuhr', time: prayerTimes.dhuhr, arabicName: PRAYER_NAMES.Dhuhr },
      { name: 'Asr', time: prayerTimes.asr, arabicName: PRAYER_NAMES.Asr },
      { name: 'Maghrib', time: prayerTimes.maghrib, arabicName: PRAYER_NAMES.Maghrib },
      { name: 'Isha', time: prayerTimes.isha, arabicName: PRAYER_NAMES.Isha },
    ];
  }, [settings.cachedLocation, settings.calculationMethod]);

  const checkPrayerTimes = useCallback(() => {
    if (!settings.adhanNotificationsEnabled) return;

    const now = new Date();
    const today = now.toDateString();
    
    // Reset notified prayers for new day
    if (lastDateRef.current !== today) {
      notifiedPrayersRef.current.clear();
      lastDateRef.current = today;
    }

    const prayers = getPrayerTimes();
    const currentTimeMs = now.getTime();

    prayers.forEach((prayer) => {
      const prayerTimeMs = prayer.time.getTime();
      const diffMs = currentTimeMs - prayerTimeMs;
      
      // Check if within 1 minute of prayer time and not already notified
      const prayerKey = `${today}-${prayer.name}`;
      const isDisabled = settings.disabledAdhanPrayers?.includes(prayer.name);
      
      if (
        diffMs >= 0 &&
        diffMs < 60000 && // Within 1 minute after prayer time
        !notifiedPrayersRef.current.has(prayerKey) &&
        !isDisabled
      ) {
        notifiedPrayersRef.current.add(prayerKey);
        showPrayerNotification(prayer.name, prayer.arabicName);
        playAdhan(settings.adhanReciter || 'mishary');
      }
    });
  }, [settings, getPrayerTimes]);

  useEffect(() => {
    // Clear existing interval
    if (checkIntervalRef.current) {
      clearInterval(checkIntervalRef.current);
    }

    if (!settings.adhanNotificationsEnabled || !settings.cachedLocation) {
      return;
    }

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Check immediately
    checkPrayerTimes();

    // Check every 30 seconds
    checkIntervalRef.current = setInterval(checkPrayerTimes, 30000);

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, [settings.adhanNotificationsEnabled, settings.cachedLocation, checkPrayerTimes]);

  return { getPrayerTimes };
}
