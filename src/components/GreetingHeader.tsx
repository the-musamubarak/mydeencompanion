import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatHijri, toHijri } from '@/lib/hijri';

interface GreetingHeaderProps {
  name: string;
  /** Days to shift the Hijri date, for places that follow local moon sighting. */
  hijriAdjustment?: number;
}

/** Greeting row that sits on the green hero banner. */
export function GreetingHeader({ name, hijriAdjustment = 0 }: GreetingHeaderProps) {
  const hijri = formatHijri(toHijri(new Date(), hijriAdjustment));
  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-white/80">Assalamu Alaikum,</p>
        <h1 className="truncate font-display text-[1.75rem] leading-tight text-white">{name}</h1>
        {hijri && <p className="mt-0.5 text-xs text-gold-light">{hijri}</p>}
      </div>
      <Link
        to="/settings"
        aria-label="Notification settings"
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      >
        <Bell className="h-5 w-5" />
        <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-gold ring-2 ring-[#672CBC]" aria-hidden="true" />
      </Link>
    </motion.div>
  );
}
