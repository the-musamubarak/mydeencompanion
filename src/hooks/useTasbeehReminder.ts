import { useEffect, useRef, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

// Short tasbeeh phrases
const TASBEEH_PHRASES = [
  { arabic: 'سُبْحَانَ اللَّهِ', transliteration: 'SubhanAllah', meaning: 'Glory be to Allah' },
  { arabic: 'الْحَمْدُ لِلَّهِ', transliteration: 'Alhamdulillah', meaning: 'Praise be to Allah' },
  { arabic: 'اللَّهُ أَكْبَرُ', transliteration: 'Allahu Akbar', meaning: 'Allah is the Greatest' },
  { arabic: 'أَسْتَغْفِرُ اللَّهَ', transliteration: 'Astaghfirullah', meaning: 'I seek forgiveness from Allah' },
  { arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', transliteration: 'La ilaha illallah', meaning: 'There is no god but Allah' },
  { arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', transliteration: 'La hawla wa la quwwata illa billah', meaning: 'There is no power nor strength except with Allah' },
  { arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', transliteration: 'SubhanAllahi wa bihamdihi', meaning: 'Glory be to Allah and His is the praise' },
  { arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', transliteration: 'Allahumma salli ala Muhammad', meaning: 'O Allah, send blessings upon Muhammad' },
];

interface UseTasbeehReminderProps {
  enabled: boolean;
  intervalMinutes: number;
}

export function useTasbeehReminder({ enabled, intervalMinutes }: UseTasbeehReminderProps) {
  const intervalRef = useRef<ReturnType<typeof window.setInterval> | null>(null);
  
  const showRandomTasbeeh = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * TASBEEH_PHRASES.length);
    const phrase = TASBEEH_PHRASES[randomIndex];
    
    // Show toast notification
    toast({
      title: phrase.arabic,
      description: `${phrase.transliteration} - ${phrase.meaning}`,
      duration: 10000, // Show for 10 seconds
    });
    
    // Also show browser notification if permitted
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(phrase.transliteration, {
        body: `${phrase.arabic}\n${phrase.meaning}`,
        icon: '/app-icon.png',
        tag: 'tasbeeh-reminder',
      });
    }
  }, []);
  
  useEffect(() => {
    // Clear existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    if (enabled && intervalMinutes > 0) {
      // Convert minutes to milliseconds
      const intervalMs = intervalMinutes * 60 * 1000;
      
      // Set up the interval
      intervalRef.current = setInterval(showRandomTasbeeh, intervalMs);
      
      // Show initial toast to confirm it's active
      toast({
        title: 'Tasbeeh Reminders Active',
        description: `You'll receive reminders every ${intervalMinutes} minutes`,
      });
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, intervalMinutes, showRandomTasbeeh]);
  
  return { showRandomTasbeeh };
}

export { TASBEEH_PHRASES };