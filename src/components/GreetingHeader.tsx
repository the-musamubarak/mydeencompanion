import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { formatHijri, toHijri } from '@/lib/hijri';
import { SunriseIcon, SunIcon, SunsetIcon, CrescentIcon } from '@/components/icons/IslamicIcons';

interface GreetingHeaderProps {
  name: string;
  /** Days to shift the Hijri date, for places that follow local moon sighting. */
  hijriAdjustment?: number;
}

const getTimeOfDay = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return { greeting: 'Good Morning', icon: 'sunrise' };
  if (hour >= 12 && hour < 17) return { greeting: 'Good Afternoon', icon: 'sun' };
  if (hour >= 17 && hour < 21) return { greeting: 'Good Evening', icon: 'sunset' };
  return { greeting: 'Good Night', icon: 'crescent' };
};


export function GreetingHeader({ name, hijriAdjustment = 0 }: GreetingHeaderProps) {
  const [timeData, setTimeData] = useState(getTimeOfDay);

  useEffect(() => {
    const interval = setInterval(() => {
      const next = getTimeOfDay();
      setTimeData((prev) => (prev.greeting !== next.greeting ? next : prev));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const { greeting, icon } = timeData;
  const TimeIcon = { sunrise: SunriseIcon, sun: SunIcon, sunset: SunsetIcon, crescent: CrescentIcon }[icon];
  const hijri = formatHijri(toHijri(new Date(), hijriAdjustment));

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-4 mt-4 mb-2 rounded-[28px] premium-card px-5 py-5 flex items-center justify-between overflow-hidden"
    >
      <div className="relative z-10 min-w-0">
        <p className="font-quran text-lg text-primary leading-tight">السَّلَامُ عَلَيْكُمْ</p>
        <h1 className="text-2xl font-bold tracking-tight leading-tight mt-1 truncate">
          {greeting}, {name}
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {hijri && <span className="block text-xs mt-0.5">{hijri}</span>}
        </p>
      </div>
      <div className="w-14 h-14 rounded-2xl glass-card flex items-center justify-center text-primary" aria-hidden="true">
        <TimeIcon className="h-8 w-8" />
      </div>
    </motion.div>
  );
}
