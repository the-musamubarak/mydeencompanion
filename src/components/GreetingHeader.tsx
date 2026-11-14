import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface GreetingHeaderProps {
  name: string;
}

const getTimeOfDay = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return { greeting: 'Good Morning', arabic: 'صباح الخير', emoji: '🌅' };
  if (hour >= 12 && hour < 17) return { greeting: 'Good Afternoon', arabic: 'مساء الخير', emoji: '☀️' };
  if (hour >= 17 && hour < 21) return { greeting: 'Good Evening', arabic: 'مساء الخير', emoji: '🌇' };
  return { greeting: 'Good Night', arabic: 'تصبح على خير', emoji: '🌙' };
};

function hijriDate() {
  try {
    return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  } catch {
    return '';
  }
}

export function GreetingHeader({ name }: GreetingHeaderProps) {
  const [timeData, setTimeData] = useState(getTimeOfDay);

  useEffect(() => {
    const interval = setInterval(() => {
      const next = getTimeOfDay();
      setTimeData((prev) => (prev.greeting !== next.greeting ? next : prev));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const { greeting, arabic, emoji } = timeData;
  const hijri = hijriDate();

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="px-5 pt-6 pb-3 flex items-center justify-between"
    >
      <div>
        <p className="font-quran text-lg text-primary leading-tight">السَّلَامُ عَلَيْكُمْ</p>
        <h1 className="text-display leading-tight">{name}</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {greeting} • {arabic}
          {hijri && <span className="block text-xs mt-0.5">{hijri}</span>}
        </p>
      </div>
      <div className="w-14 h-14 rounded-2xl glass-card flex items-center justify-center text-3xl animate-float" aria-hidden="true">
        {emoji}
      </div>
    </motion.div>
  );
}
