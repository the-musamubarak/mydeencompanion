import { useEffect, useRef } from 'react';
import { UserSettings } from '@/hooks/useLocalStorage';
import { toast } from '@/hooks/use-toast';

interface UseAzkarReminderProps {
  settings: UserSettings;
}

export function useAzkarReminder({ settings }: UseAzkarReminderProps) {
  const checkIntervalRef = useRef<ReturnType<typeof window.setInterval> | null>(null);
  const notifiedRef = useRef<{ morning: boolean; evening: boolean }>({ morning: false, evening: false });
  const lastDateRef = useRef<string>('');

  useEffect(() => {
    if (checkIntervalRef.current) {
      clearInterval(checkIntervalRef.current);
    }

    if (!settings.azkarReminderEnabled) {
      return;
    }

    const checkTime = () => {
      const now = new Date();
      const today = now.toDateString();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      // Reset for new day
      if (lastDateRef.current !== today) {
        notifiedRef.current = { morning: false, evening: false };
        lastDateRef.current = today;
      }

      // Morning Azkar
      if (
        currentTime === settings.morningAzkarTime &&
        !notifiedRef.current.morning
      ) {
        notifiedRef.current.morning = true;
        
        toast({
          title: '☀️ أذكار الصباح',
          description: 'حان وقت أذكار الصباح - Morning Azkar time',
          duration: 10000,
        });

        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('☀️ Morning Azkar - أذكار الصباح', {
            body: 'Start your day with morning remembrance of Allah',
            icon: '/app-icon.png',
            tag: 'morning-azkar',
          });
        }
      }

      // Evening Azkar
      if (
        currentTime === settings.eveningAzkarTime &&
        !notifiedRef.current.evening
      ) {
        notifiedRef.current.evening = true;
        
        toast({
          title: '🌙 أذكار المساء',
          description: 'حان وقت أذكار المساء - Evening Azkar time',
          duration: 10000,
        });

        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('🌙 Evening Azkar - أذكار المساء', {
            body: 'End your day with evening remembrance of Allah',
            icon: '/app-icon.png',
            tag: 'evening-azkar',
          });
        }
      }
    };

    // Check immediately
    checkTime();

    // Check every minute
    checkIntervalRef.current = setInterval(checkTime, 60000);

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, [settings.azkarReminderEnabled, settings.morningAzkarTime, settings.eveningAzkarTime]);
}
