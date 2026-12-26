import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, ChevronRight, Clock } from 'lucide-react';
import { MosqueSilhouette } from '@/components/illustrations/Illustrations';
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

export function NextPrayerCard({ settings, variant = 'hero' }: { settings: UserSettings; variant?: 'hero' | 'tile' }) {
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
  }, [dayKey, loc?.lat, loc?.lng, settings.calculationMethod, settings.asrMadhab, settings.highLatitudeRule, JSON.stringify(settings.prayerAdjustments ?? {})]);

  const upcoming = slots.find((s) => s.time.getTime() > now.getTime());
  const nextKey = upcoming?.time.getTime();
  const nextName = upcoming?.name;
  useEffect(() => {
    if (nextKey && nextName) {
      updateWidgets({ prayerName: nextName, prayerArabic: PRAYER_ARABIC[nextName], prayerAt: nextKey });
    }
  }, [nextKey, nextName]);

  if (variant === 'tile' && (!loc || slots.length === 0)) {
    return (
      <Link to="/prayer-times" className="card-premium flex items-center gap-4 p-4">
        <span className="icon-tile h-12 w-12 rounded-2xl"><MapPin className="h-6 w-6" /></span>
        <span className="flex-1">
          <span className="block font-semibold text-foreground">Set your location</span>
          <span className="block text-sm text-muted-foreground">For accurate prayer times</span>
        </span>
        <ChevronRight className="h-5 w-5 text-muted-foreground" />
      </Link>
    );
  }

  if (!loc || slots.length === 0) {
    return (
      <Link to="/prayer-times" className="relative block overflow-hidden rounded-3xl border border-white/15 bg-black/15 p-5 text-white backdrop-blur-md">
        <MosqueSilhouette className="pointer-events-none absolute -bottom-2 -right-2 h-24 opacity-60" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15"><MapPin className="h-5 w-5" /></div>
          <div className="flex-1">
            <p className="font-semibold">Set your location</p>
            <p className="text-sm text-white/75">Get accurate prayer times and a live countdown</p>
          </div>
          <ChevronRight className="h-5 w-5 opacity-80" />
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
  const countdown = h > 0 ? `${h}h ${pad(m)}m` : `${m}m ${pad(s)}s`;

  if (variant === 'tile') {
    return (
      <Link to="/prayer-times" className="card-premium flex items-center gap-4 p-4" aria-label={`Next prayer ${next.name} at ${fmtClock(next.time)}`}>
        <span className="icon-tile h-12 w-12 rounded-2xl"><Clock className="h-6 w-6" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-medium text-muted-foreground">Next prayer</span>
          <span className="block text-lg font-semibold text-foreground">{next.name} <span className="font-normal text-muted-foreground">{fmtClock(next.time)}</span></span>
        </span>
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold tabular-nums text-accent-foreground">In {countdown}</span>
      </Link>
    );
  }

  const today = slots.filter((x) => x.time.toDateString() === now.toDateString());

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl border border-white/15 bg-black/15 p-5 text-white shadow-[0_18px_40px_-20px_rgba(0,0,0,0.55)] backdrop-blur-md">
      <MosqueSilhouette className="pointer-events-none absolute -bottom-1 -right-3 h-32 sm:h-36" />
      <Link to="/prayer-times" className="relative block focus-visible:outline-none">
        <p className="text-sm text-white/80">Next Prayer</p>
        <p className="mt-0.5 font-display text-[2.1rem] leading-none">{next.name}</p>
        <p className="mt-1.5 font-quran text-lg text-gold-light">{PRAYER_ARABIC[next.name]}</p>
        <p className="mt-2 text-2xl font-semibold tabular-nums">{fmtClock(next.time)}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tabular-nums backdrop-blur-sm">
          <Clock className="h-3.5 w-3.5 text-gold-light" /> In {countdown}
        </span>
        {loc.name && (
          <p className="mt-2.5 flex items-center gap-1 text-xs text-white/70"><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{loc.name}</span></p>
        )}
      </Link>

      <div className="relative mt-4 h-1 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
        <div className="h-full rounded-full gradient-gold-rich transition-[width] duration-1000 ease-linear" style={{ width: `${progress * 100}%` }} />
      </div>

      <div className="relative mt-3 grid grid-cols-5 gap-1.5">
        {today.map((p) => {
          const isNext = p.name === next.name && p.time.getTime() === next.time.getTime();
          const passed = p.time.getTime() <= now.getTime();
          return (
            <div key={p.name} className={`rounded-xl py-2 text-center transition-colors ${isNext ? 'bg-white text-primary shadow-md' : passed ? 'bg-white/5 text-white/50' : 'bg-white/12'}`}>
              <p className="text-[10px] font-medium">{p.name}</p>
              <p className="text-[11px] font-semibold tabular-nums">{fmtClock(p.time)}</p>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
