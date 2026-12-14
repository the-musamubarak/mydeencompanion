import { useEffect } from 'react';
import { UserSettings } from '@/hooks/useLocalStorage';

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

type SettingsUpdater = (value: UserSettings | ((prev: UserSettings) => UserSettings)) => void;

export function useAzkarAutoReset(_settings: UserSettings, onUpdateSettings: SettingsUpdater) {
  useEffect(() => {
    const checkAndReset = () => {
      const now = new Date();
      const today = localDateKey(now);

      onUpdateSettings((prev) => {
        const lastResetDate = prev.lastAzkarResetDate || '';
        const newDay = lastResetDate !== today;
        if (!newDay) return prev;

        const progress = { ...prev.azkarProgress };
        progress['morning'] = {};
        progress['evening'] = {};

        return {
          ...prev,
          azkarProgress: progress,
          lastAzkarResetDate: today,
          lastAzkarResetHour: now.getHours(),
        };
      });
    };

    checkAndReset();
    const interval = setInterval(checkAndReset, 60000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
