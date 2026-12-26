import { dayKey } from '@/services/activity';
import { useEffect, useRef } from 'react';
import { UserSettings } from '@/hooks/useLocalStorage';
import { toast } from '@/hooks/use-toast';

interface UseQuranReminderProps {
  settings: UserSettings;
}

export function useQuranReminder({ settings }: UseQuranReminderProps) {
  const checkIntervalRef = useRef<ReturnType<typeof window.setInterval> | null>(null);
  const notifiedRef = useRef<boolean>(false);
  const lastDateRef = useRef<string>('');

  useEffect(() => {
    if (checkIntervalRef.current) {
      clearInterval(checkIntervalRef.current);
    }

    if (!settings.quranReminderEnabled) {
      return;
    }

    const checkTime = () => {
      const now = new Date();
      const today = now.toDateString();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      // Reset for new day
      if (lastDateRef.current !== today) {
        notifiedRef.current = false;
        lastDateRef.current = today;
      }

      // Quran Reading Reminder
      if (
        currentTime === settings.quranReminderTime &&
        !notifiedRef.current
      ) {
        notifiedRef.current = true;
        
        // Check if user has read today
        const hasReadToday = settings.lastReadDate === dayKey(new Date());
        
        const message = hasReadToday
          ? 'Continue your Quran journey - اقرأ المزيد من القرآن'
          : 'You haven\'t read Quran today - لم تقرأ القرآن اليوم';

        toast({
          title: 'Quran Reading Time',
          description: message,
          duration: 10000,
        });

        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('القرآن الكريم', {
            body: message,
            icon: '/icon-192.png',
            tag: 'quran-reminder',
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
  }, [settings.quranReminderEnabled, settings.quranReminderTime, settings.lastReadDate]);
}
