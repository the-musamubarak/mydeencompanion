import { openShare } from '@/components/ShareSheet';
import { recordAzkar } from '@/services/activity';
import { useState, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon as MoonIcon, Check, ChevronLeft, ChevronRight, RefreshCw, Copy, Share2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { morningAzkar, eveningAzkar, AzkarCategory, Dhikr } from '@/data/azkarData';
import { UserSettings } from '@/hooks/useLocalStorage';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface AzkarPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

export function AzkarPage({ settings, onUpdateSettings }: AzkarPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') || 'morning';
  const [currentIndex, setCurrentIndex] = useState(0);

  const category = type === 'morning' ? morningAzkar : eveningAzkar;
  const currentDhikr = category.azkar[currentIndex];
  
  const getProgress = (dhikrId: number): number => {
    return settings.azkarProgress?.[category.id]?.[dhikrId] || 0;
  };

  const incrementProgress = (dhikr: Dhikr) => {
    const currentProgress = getProgress(dhikr.id);
    if (currentProgress >= dhikr.count) return;

    const newProgress = {
      ...settings.azkarProgress,
      [category.id]: {
        ...(settings.azkarProgress?.[category.id] || {}),
        [dhikr.id]: currentProgress + 1,
      },
    };

    onUpdateSettings(recordAzkar({ ...settings, azkarProgress: newProgress }, 1, new Date()));
  };

  const resetProgress = (dhikrId: number) => {
    const newProgress = {
      ...settings.azkarProgress,
      [category.id]: {
        ...(settings.azkarProgress?.[category.id] || {}),
        [dhikrId]: 0,
      },
    };

    onUpdateSettings({
      ...settings,
      azkarProgress: newProgress,
    });
  };

  const resetCategory = () => {
    onUpdateSettings({
      ...settings,
      azkarProgress: {
        ...settings.azkarProgress,
        [category.id]: {},
      },
    });
    setCurrentIndex(0);
    toast({ title: 'Azkar Reset', description: `${category.name} progress has been reset.` });
  };

  const totalDhikrs = category.azkar.length;
  const completedDhikrs = category.azkar.filter(
    (d) => getProgress(d.id) >= d.count
  ).length;
  const overallProgress = (completedDhikrs / totalDhikrs) * 100;

  const goNext = () => {
    if (currentIndex < category.azkar.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  // Handle touch/swipe
  const touchStart = useRef<number>(0);
  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const copyDhikr = (dhikr: Dhikr) => {
    const text = `${dhikr.arabic}\n\n${dhikr.transliteration}\n\n${dhikr.translation}`;
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: "Dhikr copied to clipboard" });
  };

  const shareDhikr = (dhikr: Dhikr) => {
    const text = `${dhikr.arabic}\n\n${dhikr.translation}`;
    openShare({ kind: 'Dhikr', arabic: dhikr.arabic, translation: dhikr.translation, reference: category.name, text });
  };

  const progress = getProgress(currentDhikr.id);
  const isComplete = progress >= currentDhikr.count;
  const percentage = (progress / currentDhikr.count) * 100;

  return (
    <div className="min-h-screen page-backdrop pb-28">
      {/* Header */}
      <div className="sticky top-0 z-40 glass-nav border-b border-border/60">
        <div className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-foreground">{category.arabicName}</h1>
              <p className="text-muted-foreground">{category.name}</p>
            </div>
            <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center">
              {type === 'morning' ? (
                <Sun className="w-6 h-6 text-primary-foreground" />
              ) : (
                <MoonIcon className="w-6 h-6 text-primary-foreground" />
              )}
            </div>
          </div>

          {/* Toggle - Morning/Evening at Top */}
          <div className="flex gap-2 mb-4">
            <Link
              to="/azkar?type=morning"
              onClick={() => setCurrentIndex(0)}
              className={cn(
                'flex-1 py-3 px-4 rounded-xl text-center font-medium transition-all',
                type === 'morning'
                  ? 'gradient-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              <Sun className="w-4 h-4 inline-block mr-2" />
              Morning
            </Link>
            <Link
              to="/azkar?type=evening"
              onClick={() => setCurrentIndex(0)}
              className={cn(
                'flex-1 py-3 px-4 rounded-xl text-center font-medium transition-all',
                type === 'evening'
                  ? 'gradient-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              <MoonIcon className="w-4 h-4 inline-block mr-2" />
              Evening
            </Link>
          </div>

          {/* Overall Progress */}
          <div className="bg-card rounded-xl p-4 border border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Session Progress</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">
                  {completedDhikrs}/{totalDhikrs} completed
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetCategory}
                  disabled={completedDhikrs === 0 && Object.values(settings.azkarProgress?.[category.id] || {}).every((value) => value === 0)}
                  className="h-8 gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reset
                </Button>
              </div>
            </div>
            <Progress value={overallProgress} className="h-2" />
          </div>
        </div>
      </div>

      {/* Swipeable Dhikr Card */}
      <div 
        className="p-4"
        onTouchStart={(e) => { touchStart.current = e.touches[0].clientX; }}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative">
          {/* Navigation Arrows */}
          <div className="absolute inset-y-0 -left-2 flex items-center z-10">
            <Button
              variant="ghost"
              size="icon"
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="h-12 w-12 rounded-full bg-background/80 backdrop-blur-sm shadow-lg disabled:opacity-30"
            >
              <ChevronLeft className="w-6 h-6" />
            </Button>
          </div>
          
          <div className="absolute inset-y-0 -right-2 flex items-center z-10">
            <Button
              variant="ghost"
              size="icon"
              onClick={goNext}
              disabled={currentIndex === category.azkar.length - 1}
              className="h-12 w-12 rounded-full bg-background/80 backdrop-blur-sm shadow-lg disabled:opacity-30"
            >
              <ChevronRight className="w-6 h-6" />
            </Button>
          </div>

          {/* Dhikr Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentDhikr.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="mx-8"
            >
              <div className={cn(
                "rounded-2xl border overflow-hidden transition-all min-h-[450px] flex flex-col",
                isComplete
                  ? 'bg-accent border-primary/30'
                  : 'bg-card border-border'
              )}>
                {/* Main Card */}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <div className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center transition-all',
                      isComplete ? 'bg-primary' : 'bg-muted'
                    )}>
                      {isComplete ? (
                        <Check className="w-5 h-5 text-primary-foreground" />
                      ) : (
                        <span className="text-sm font-medium text-muted-foreground">{currentIndex + 1}</span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {currentIndex + 1} / {category.azkar.length}
                    </span>
                  </div>

                  {/* Arabic Text */}
                  <p className="font-amiri text-xl text-right text-foreground leading-loose mb-4" dir="rtl">
                    {currentDhikr.arabic}
                  </p>

                  {/* Transliteration */}
                  <div className="mb-3">
                    <p className="text-xs text-muted-foreground mb-1">Transliteration</p>
                    <p className="text-sm text-foreground italic">{currentDhikr.transliteration}</p>
                  </div>

                  {/* Translation */}
                  <div className="mb-4 flex-1">
                    <p className="text-xs text-muted-foreground mb-1">Translation</p>
                    <p className="text-sm text-foreground">{currentDhikr.translation}</p>
                  </div>

                  {/* Benefit */}
                  {currentDhikr.benefit && (
                    <div className="bg-secondary/20 rounded-lg p-3 mb-4">
                      <p className="text-xs text-secondary font-medium">Benefit</p>
                      <p className="text-sm text-foreground mt-1">{currentDhikr.benefit}</p>
                    </div>
                  )}

                  {/* Progress Bar */}
                  <div className="flex items-center gap-3 mb-4">
                    <Progress value={percentage} className="h-2 flex-1" />
                    <span className="text-sm font-medium text-muted-foreground min-w-[60px] text-right">
                      {progress}/{currentDhikr.count}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-auto">
                    <Button
                      onClick={() => incrementProgress(currentDhikr)}
                      disabled={isComplete}
                      className="flex-1 gradient-primary text-primary-foreground"
                    >
                      {isComplete ? 'Completed' : `Tap to Count (${progress}/${currentDhikr.count})`}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Reset this dhikr"
                      onClick={() => resetProgress(currentDhikr.id)}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Copy/Share */}
                  <div className="flex justify-center gap-4 mt-3">
                    <Button variant="ghost" size="sm" onClick={() => copyDhikr(currentDhikr)}>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => shareDhikr(currentDhikr)}>
                      <Share2 className="w-4 h-4 mr-2" />
                      Share
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Progress Dots */}
        <div className="flex justify-center gap-1 mt-4 flex-wrap max-w-xs mx-auto">
          {category.azkar.map((dhikr, index) => {
            const dhikrProgress = getProgress(dhikr.id);
            const dhikrComplete = dhikrProgress >= dhikr.count;
            return (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  index === currentIndex
                    ? "bg-primary w-4"
                    : dhikrComplete
                    ? "bg-primary/50"
                    : "bg-muted-foreground/30"
                )}
              />
            );
          })}
        </div>

        {/* Swipe Hint */}
        <p className="text-center text-xs text-muted-foreground mt-3">
          Swipe or use arrows to navigate • Tap card to count
        </p>
      </div>
    </div>
  );
}
