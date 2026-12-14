import { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, ChevronDown, Check, Vibrate, ArrowLeft } from 'lucide-react';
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
      onUpdateSettings({ ...settings, tasbeehCounts: newCounts });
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

  return (
    <div className="min-h-screen page-backdrop pb-28 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1 text-center">
            <h1 className="text-2xl font-bold text-foreground">تسبيح</h1>
            <p className="text-sm text-muted-foreground">Tasbeeh Counter</p>
          </div>
          <div className="w-10" /> {/* Spacer for centering */}
        </div>
      </div>

      {/* Preset Selector */}
      <div className="p-4">
        <button
          onClick={() => setShowPresets(!showPresets)}
          className="w-full p-4 rounded-2xl bg-card border border-border/70 shadow-card flex items-center justify-between"
        >
          <div className="text-left">
            <p className="font-amiri text-xl text-foreground">{selectedPreset.arabic}</p>
            <p className="text-sm text-muted-foreground">{selectedPreset.translation}</p>
          </div>
          <ChevronDown
            className={cn(
              'w-5 h-5 text-muted-foreground transition-transform',
              showPresets && 'rotate-180'
            )}
          />
        </button>

        <AnimatePresence>
          {showPresets && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-2 p-2 rounded-2xl bg-card border border-border/70 shadow-card space-y-1">
                {tasbeehPresets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      setSelectedPreset(preset);
                      setShowPresets(false);
                    }}
                    className={cn(
                      'w-full p-3 rounded-lg text-left transition-all flex items-center justify-between',
                      selectedPreset.id === preset.id
                        ? 'bg-accent'
                        : 'hover:bg-muted'
                    )}
                  >
                    <div>
                      <p className="font-amiri text-lg text-foreground">{preset.arabic}</p>
                      <p className="text-xs text-muted-foreground">{preset.translation}</p>
                    </div>
                    {selectedPreset.id === preset.id && (
                      <Check className="w-4 h-4 text-primary" />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Counter Display */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {/* Count Number */}
        <motion.div
          key={count}
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-4"
        >
          <span className="text-7xl font-bold text-foreground tabular-nums">{count}</span>
        </motion.div>

        {/* Target */}
        <p className="text-muted-foreground mb-8">
          Target: {selectedPreset.target}
          {isComplete && (
            <span className="ml-2 text-primary">Complete</span>
          )}
        </p>

        {/* Progress Ring */}
        <div className="relative mb-8">
          <svg className="w-64 h-64 -rotate-90">
            {/* Background Circle */}
            <circle
              cx="128"
              cy="128"
              r="120"
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth="8"
            />
            {/* Progress Circle */}
            <motion.circle
              cx="128"
              cy="128"
              r="120"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 120}
              initial={{ strokeDashoffset: 2 * Math.PI * 120 }}
              animate={{
                strokeDashoffset: 2 * Math.PI * 120 * (1 - progress / 100),
              }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            />
          </svg>

          {/* Tap Button */}
          <button
            ref={buttonRef}
            onClick={handleCount}
            className="absolute inset-8 rounded-full tasbeeh-button flex items-center justify-center text-primary-foreground emerald-glow active:scale-95 transition-transform touch-manipulation"
          >
            {/* Ripple Effects */}
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                className="absolute w-4 h-4 rounded-full bg-primary-foreground/30 tasbeeh-ripple"
                style={{
                  left: ripple.x - 8,
                  top: ripple.y - 8,
                }}
              />
            ))}
            
            <div className="text-center z-10">
              <p className="font-amiri text-2xl mb-1">{selectedPreset.arabic}</p>
              <p className="text-sm opacity-80">Tap to count</p>
            </div>
          </button>
        </div>

        {/* Reset Button */}
        <Button
          variant="outline"
          onClick={handleReset}
          className="gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Counter
        </Button>
      </div>
    </div>
  );
}
