import { useEffect } from 'react';
import { UserSettings } from '@/hooks/useLocalStorage';

// Morning azkar reset at noon, evening azkar reset at the start of a new day.
const MORNING_RESET_HOUR = 12;

type SettingsUpdater = (value: UserSettings | ((prev: UserSettings) => UserSettings)) => void;

export function useAzkarAutoReset(_settings: UserSettings, onUpdateSettings: SettingsUpdater) {
  useEffect(() => {
    const checkAndReset = () => {
      const now = new Date();
      const currentHour = now.getHours();
      const today = now.toDateString();

      onUpdateSettings((prev) => {
        const lastResetDate = prev.lastAzkarResetDate || '';
        const lastResetHour = prev.lastAzkarResetHour ?? -1;
        const newDay = lastResetDate !== today;
        const noonPassed =
          currentHour >= MORNING_RESET_HOUR &&
          (newDay || lastResetHour < MORNING_RESET_HOUR);

        if (!newDay && !noonPassed) return prev;

        const progress = { ...prev.azkarProgress };
        // New day: clear evening. Past noon: clear morning.
        if (newDay && progress['evening']) progress['evening'] = {};
        // Reached only on a new day or after noon, so morning progress is stale either way.
        if (progress['morning']) progress['morning'] = {};

        return {
          ...prev,
          azkarProgress: progress,
          lastAzkarResetDate: today,
          lastAzkarResetHour: currentHour,
        };
      });
    };

    checkAndReset();
    const interval = setInterval(checkAndReset, 60000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
