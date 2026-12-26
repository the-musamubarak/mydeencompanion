import { useState, useCallback, useRef } from 'react';
import { recordTasbeeh } from '@/services/activity';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, ChevronDown, Check, ArrowLeft } from 'lucide-react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Button } from '@/components/ui/button';
import { tasbeehPresets } from '@/data/azkarData';
import { UserSettings } from '@/hooks/useLocalStorage';
import { cn } from '@/lib/utils';

interface TasbeehPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

export function TasbeehPage({ settings, onUpdateSettings }: TasbeehPageProps) {
  const navigate = useNavigate();
  const [selectedPreset, setSelectedPreset] = useState(tasbeehPresets[0]);
  const [showPresets, setShowPresets] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rippleId = useRef(0);

  const count = settings.tasbeehCounts?.[selectedPreset.id] || 0;
  const progress = Math.min((count / selectedPreset.target) * 100, 100);
  const isComplete = count >= selectedPreset.target;

  const handleCount = useCallback(
    (e: React.MouseEvent<HTMLButtonElement> | React.TouchEvent<HTMLButtonElement>) => {
      // Haptic tap: native on device, Vibration API on the web; stronger on completion
      const completing = count + 1 === selectedPreset.target;
      Haptics.impact({ style: completing ? ImpactStyle.Heavy : ImpactStyle.Light }).catch(() => {
        navigator.vibrate?.(completing ? [30, 40, 30] : 10);
      });

      // Add ripple effect
      const button = buttonRef.current;
      if (button) {
        const rect = button.getBoundingClientRect();
        let x, y;
        
        if ('touches' in e) {
          x = e.touches[0].clientX - rect.left;
          y = e.touches[0].clientY - rect.top;
        } else {
          x = e.clientX - rect.left;
          y = e.clientY - rect.top;
        }

        const id = rippleId.current++;
        setRipples((prev) => [...prev, { id, x, y }]);
        setTimeout(() => {
          setRipples((prev) => prev.filter((r) => r.id !== id));
        }, 600);
      }

      // Update count
      const newCounts = {
        ...settings.tasbeehCounts,
        [selectedPreset.id]: count + 1,
      };
      onUpdateSettings(recordTasbeeh({ ...settings, tasbeehCounts: newCounts }, 1, new Date()));
    },
    [count, selectedPreset.id, settings, onUpdateSettings]
  );

  const handleReset = () => {
    const newCounts = {
      ...settings.tasbeehCounts,
      [selectedPreset.id]: 0,
    };
    onUpdateSettings({ ...settings, tasbeehCounts: newCounts });
  };

  const R = 128;
  const CIRC = 2 * Math.PI * R;

  return (
    <div className="gradient-hero geo-pattern flex min-h-screen flex-col pb-28 text-white">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <Button variant="ghost" size="icon" onClick={() => navigate('/')} aria-label="Back" className="h-10 w-10 rounded-full text-white hover:bg-white/15 hover:text-white">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 text-center">
          <h1 className="text-2xl text-white">Tasbeeh</h1>
        </div>
        <div className="w-10" />
      </div>

      {/* Preset selector */}
      <div className="px-4 pt-4">
        <button
          onClick={() => setShowPresets(!showPresets)}
          aria-expanded={showPresets}
          className="flex w-full items-center justify-between rounded-2xl border border-white/15 bg-white/10 p-4 text-left backdrop-blur-md"
        >
          <div>
            <p lang="ar" className="font-quran text-xl leading-[1.9]">{selectedPreset.arabic}</p>
            <p className="text-sm text-white/75">{selectedPreset.translation}</p>
          </div>
          <ChevronDown className={cn('h-5 w-5 text-white/70 transition-transform', showPresets && 'rotate-180')} />
        </button>

        <AnimatePresence>
          {showPresets && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-2 space-y-1 rounded-2xl bg-card p-2 text-foreground shadow-elevated">
                {tasbeehPresets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => { setSelectedPreset(preset); setShowPresets(false); }}
                    className={cn('flex w-full items-center justify-between rounded-xl p-3 text-left transition-all', selectedPreset.id === preset.id ? 'bg-accent' : 'hover:bg-muted')}
                  >
                    <div>
                      <p lang="ar" className="font-quran text-lg leading-[1.9]">{preset.arabic}</p>
                      <p className="text-xs text-muted-foreground">{preset.translation}</p>
                    </div>
                    {selectedPreset.id === preset.id && <Check className="h-4 w-4 text-primary" />}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Counter dial */}
      <div className="flex flex-1 flex-col items-center justify-center p-4">
        <div className="relative mb-8 h-[19rem] w-[19rem]">
          <svg viewBox="0 0 288 288" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id="tz-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBC6AE" /><stop offset="1" stopColor="#F2936C" /></linearGradient>
            </defs>
            <circle cx="144" cy="144" r={R} fill="none" stroke="white" strokeOpacity="0.14" strokeWidth="8" />
            <motion.circle
              cx="144" cy="144" r={R} fill="none" stroke="url(#tz-gold)" strokeWidth="8" strokeLinecap="round"
              strokeDasharray={CIRC}
              initial={{ strokeDashoffset: CIRC }}
              animate={{ strokeDashoffset: CIRC * (1 - progress / 100) }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="ring-glow"
            />
          </svg>

          <button
            ref={buttonRef}
            onClick={handleCount}
            aria-label={`Count ${selectedPreset.translation}. Current count ${count} of ${selectedPreset.target}`}
            className="ring-gold absolute inset-5 flex touch-manipulation items-center justify-center overflow-hidden rounded-full text-foreground shadow-[0_24px_50px_-16px_rgba(0,0,0,0.6)] transition-transform active:scale-[0.97]"
          >
            {ripples.map((ripple) => (
              <span key={ripple.id} className="tasbeeh-ripple absolute h-4 w-4 rounded-full bg-primary/25" style={{ left: ripple.x - 8, top: ripple.y - 8 }} />
            ))}
            <div className="z-10 text-center">
              <motion.p key={count} initial={{ scale: 1.18, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} className="text-[4.5rem] font-bold leading-none tabular-nums text-primary">{count}</motion.p>
              <p className="mt-1 text-lg font-medium text-muted-foreground tabular-nums">/ {selectedPreset.target}</p>
              <p className="mt-2 text-xs font-medium uppercase tracking-widest text-muted-foreground/80">{isComplete ? 'Complete' : 'Tap to count'}</p>
            </div>
          </button>
        </div>

        <Button onClick={handleReset} className="h-12 gap-2 rounded-full bg-white px-10 text-base font-semibold text-primary shadow-elevated hover:bg-white/90">
          <RotateCcw className="h-4 w-4" />
          Reset
        </Button>
      </div>
    </div>
  );
}
