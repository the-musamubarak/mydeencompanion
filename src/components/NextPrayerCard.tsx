import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, ChevronRight } from 'lucide-react';
import { getPrayerTimesForDay, PRAYER_ARABIC } from '@/services/notifications';
import { updateWidgets } from '@/services/widgetBridge';
import type { UserSettings } from '@/hooks/useLocalStorage';

interface Slot { name: string; time: Date }

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

const pad = (n: number) => n.toString().padStart(2, '0');
const fmtClock = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function NextPrayerCard({ settings }: { settings: UserSettings }) {
  const now = useNow();
  const loc = settings.cachedLocation;
  const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

  // Yesterday / today / tomorrow so the ring works across midnight
  const slots: Slot[] = useMemo(() => {
    if (!loc) return [];
    const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    const shift = (n: number) => new Date(base.getTime() + n * 86_400_000);
    return [-1, 0, 1].flatMap((n) => getPrayerTimesForDay(settings, shift(n)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayKey, loc?.lat, loc?.lng, settings.calculationMethod]);

  const upcoming = slots.find((s) => s.time.getTime() > now.getTime());
  const nextKey = upcoming?.time.getTime();
  const nextName = upcoming?.name;
  useEffect(() => {
    if (nextKey && nextName) {
      updateWidgets({ prayerName: nextName, prayerArabic: PRAYER_ARABIC[nextName], prayerAt: nextKey });
    }
  }, [nextKey, nextName]);

  if (!loc || slots.length === 0) {
    return (
      <Link to="/prayer-times" className="block gradient-hero islamic-pattern rounded-card p-5 text-white shadow-elevated">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="font-semibold">Set your location</p>
            <p className="text-sm text-white/80">Get accurate prayer times and a live countdown</p>
          </div>
          <ChevronRight className="w-5 h-5 opacity-80" />
        </div>
      </Link>
    );
  }

  const nextIdx = slots.findIndex((s) => s.time.getTime() > now.getTime());
  const next = slots[nextIdx];
  const prev = slots[nextIdx - 1];
  const total = next.time.getTime() - prev.time.getTime();
  const elapsed = now.getTime() - prev.time.getTime();
  const progress = Math.min(Math.max(elapsed / total, 0), 1);

  const remain = Math.max(0, Math.floor((next.time.getTime() - now.getTime()) / 1000));
  const h = Math.floor(remain / 3600);
  const m = Math.floor((remain % 3600) / 60);
  const s = remain % 60;

  const R = 74;
  const C = 2 * Math.PI * R;

  const today = slots.filter((x) => x.time.toDateString() === now.toDateString());

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-card gradient-hero islamic-pattern p-5 text-white shadow-elevated"
    >
      <div className="pointer-events-none absolute -top-16 -right-10 h-48 w-48 rounded-full bg-white/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-gold/30 blur-3xl" />

      <Link to="/prayer-times" className="relative flex items-center gap-4">
        {/* Progress ring */}
        <div className="relative w-[132px] h-[132px] shrink-0 sm:w-[168px] sm:h-[168px]">
          <svg viewBox="0 0 168 168" className="w-full h-full -rotate-90">
            <circle cx="84" cy="84" r={R} fill="none" stroke="white" strokeOpacity="0.2" strokeWidth="9" />
            <circle
              cx="84"
              cy="84"
              r={R}
              fill="none"
              stroke="hsl(var(--gold-light))"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - progress)}
              className="ring-glow transition-[stroke-dashoffset] duration-1000 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="text-[11px] uppercase tracking-widest text-white/75">Next prayer</p>
            <p className="font-amiri text-2xl leading-tight">{PRAYER_ARABIC[next.name]}</p>
            <p className="font-semibold tabular-nums text-xl leading-tight">
              {h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`}
            </p>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-3xl font-bold leading-none">{next.name}</p>
          <p className="mt-1 text-white/85 tabular-nums">{fmtClock(next.time)}</p>
          {loc.name && (
            <p className="mt-2 flex items-center gap-1 text-xs text-white/75 truncate">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">{loc.name}</span>
            </p>
          )}
        </div>
      </Link>

      {/* Today's schedule */}
      <div className="relative mt-4 grid grid-cols-5 gap-1.5">
        {today.map((p) => {
          const isNext = p.name === next.name && p.time.getTime() === next.time.getTime();
          const passed = p.time.getTime() <= now.getTime();
          return (
            <div
              key={p.name}
              className={`rounded-xl py-2 text-center backdrop-blur-sm transition-colors ${
                isNext ? 'bg-white text-primary shadow-md' : passed ? 'bg-white/10 text-white/60' : 'bg-white/20'
              }`}
            >
              <p className="text-[10px] font-medium">{p.name}</p>
              <p className="text-[11px] font-semibold tabular-nums">{fmtClock(p.time)}</p>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
