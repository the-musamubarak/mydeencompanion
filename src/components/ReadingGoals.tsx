import { effectiveStreak } from '@/services/activity';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, BookOpen, Check, Trophy, Flame, ChevronRight, Settings2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { UserSettings } from '@/hooks/useLocalStorage';
import { cn } from '@/lib/utils';

interface ReadingGoalsProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

export function ReadingGoals({ settings, onUpdateSettings }: ReadingGoalsProps) {
  const [showSettings, setShowSettings] = useState(false);

  const dailyVerseGoal = settings.dailyVerseGoal ?? 10;
  const dailyPageGoal = settings.dailyPageGoal ?? 1;
  
  // Calculate today's progress
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const todayProgress = settings.dailyReadingProgress?.[today] ?? { verses: 0, pages: 0 };
  
  const verseProgress = Math.min((todayProgress.verses / dailyVerseGoal) * 100, 100);
  const pageProgress = Math.min((todayProgress.pages / dailyPageGoal) * 100, 100);
  
  const isVerseGoalMet = todayProgress.verses >= dailyVerseGoal;
  const isPageGoalMet = todayProgress.pages >= dailyPageGoal;

  const goalPresets = [
    { verses: 5, pages: 0.5, label: 'Light', description: '5 verses / ½ page' },
    { verses: 10, pages: 1, label: 'Moderate', description: '10 verses / 1 page' },
    { verses: 20, pages: 2, label: 'Active', description: '20 verses / 2 pages' },
    { verses: 50, pages: 5, label: 'Dedicated', description: '50 verses / 5 pages' },
  ];

  const setGoal = (verses: number, pages: number) => {
    onUpdateSettings({
      ...settings,
      dailyVerseGoal: verses,
      dailyPageGoal: pages,
    });
    setShowSettings(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">Daily Reading Goals</h3>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowSettings(!showSettings)}
          className="h-8 w-8"
        >
          {showSettings ? <X className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
        </Button>
      </div>

      {/* Goal Settings */}
      {showSettings && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-3"
        >
          <p className="text-sm text-muted-foreground">Choose your daily reading target:</p>
          <div className="grid grid-cols-2 gap-2">
            {goalPresets.map((preset) => (
              <button
                key={preset.label}
                onClick={() => setGoal(preset.verses, preset.pages)}
                className={cn(
                  "p-3 rounded-xl border text-left transition-all",
                  dailyVerseGoal === preset.verses
                    ? "border-primary bg-primary/10"
                    : "border-border bg-card hover:border-primary/50"
                )}
              >
                <p className="font-medium text-foreground">{preset.label}</p>
                <p className="text-xs text-muted-foreground">{preset.description}</p>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Progress Cards */}
      {!showSettings && (
        <div className="space-y-3">
          {/* Verse Goal */}
          <div className={cn(
            "p-4 rounded-xl border",
            isVerseGoalMet ? "border-primary/50 bg-primary/10" : "border-border bg-card"
          )}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">Verses</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {todayProgress.verses} / {dailyVerseGoal}
                </span>
                {isVerseGoalMet && (
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
            </div>
            <Progress value={verseProgress} className="h-2" />
          </div>

          {/* Page Goal */}
          <div className={cn(
            "p-4 rounded-xl border",
            isPageGoalMet ? "border-primary/50 bg-primary/10" : "border-border bg-card"
          )}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">Pages</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {todayProgress.pages.toFixed(1)} / {dailyPageGoal}
                </span>
                {isPageGoalMet && (
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
            </div>
            <Progress value={pageProgress} className="h-2" />
          </div>

          {/* Streak Display */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-[hsl(var(--gold))]" />
              <span className="text-sm font-medium text-foreground">Current Streak</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-lg font-bold text-primary">{effectiveStreak(settings, new Date())}</span>
              <span className="text-sm text-muted-foreground">days</span>
            </div>
          </div>

          {/* Achievement Message */}
          {isVerseGoalMet && isPageGoalMet && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-xl bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30"
            >
              <div className="flex items-center gap-3">
                <Trophy className="w-8 h-8 text-primary" />
                <div>
                  <p className="font-semibold text-foreground">Goals Achieved!</p>
                  <p className="text-sm text-muted-foreground">
                    MashaAllah! You have completed today's reading goals.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
