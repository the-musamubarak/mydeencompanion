import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Book, Trophy, TrendingUp, Target } from 'lucide-react';
import { UserSettings } from '@/hooks/useLocalStorage';
import { surahList } from '@/services/quranService';
import { Progress } from '@/components/ui/progress';
import { Link } from 'react-router-dom';

interface ReadingProgressTrackerProps {
  settings: UserSettings;
}

// Total verses in Quran
const TOTAL_VERSES = 6236;
const TOTAL_SURAHS = 114;

// Helper to get today's date as YYYY-MM-DD
const getTodayDate = () => new Date().toISOString().split('T')[0];

// Helper to check if two dates are consecutive
const areConsecutiveDays = (date1: string, date2: string) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 1;
};

// Helper to check if date is today
const isToday = (date: string) => date === getTodayDate();

// Helper to check if date is yesterday
const isYesterday = (date: string) => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return date === yesterday.toISOString().split('T')[0];
};

export function ReadingProgressTracker({ settings }: ReadingProgressTrackerProps) {
  const stats = useMemo(() => {
    // Get unique surahs read from sessions
    const sessions = settings.readingSessions || [];
    const uniqueSurahsFromSessions = new Set(sessions.map(s => s.surahId));
    
    // Also include legacy recentlyReadSurahs
    const legacySurahs = settings.recentlyReadSurahs || [];
    legacySurahs.forEach(id => uniqueSurahsFromSessions.add(id));
    
    // Calculate actual verses read from sessions (track highest verse per surah)
    const surahProgress: Record<number, number> = {};
    sessions.forEach(session => {
      const current = surahProgress[session.surahId] || 0;
      surahProgress[session.surahId] = Math.max(current, session.lastVerse);
    });
    
    // Sum up verses read
    let versesRead = 0;
    Object.entries(surahProgress).forEach(([surahId, lastVerse]) => {
      versesRead += lastVerse;
    });
    
    // For surahs without session data, assume they were fully read
    legacySurahs.forEach(surahId => {
      if (!surahProgress[surahId]) {
        const surah = surahList.find(s => s.id === surahId);
        if (surah) {
          versesRead += surah.versesCount;
        }
      }
    });

    const surahsCompleted = uniqueSurahsFromSessions.size;
    const percentComplete = Math.round((surahsCompleted / TOTAL_SURAHS) * 100);
    const versesPercent = Math.round((versesRead / TOTAL_VERSES) * 100);

    // Calculate streak properly
    let streak = 0;
    const lastReadDate = settings.lastReadDate;
    
    if (lastReadDate) {
      if (isToday(lastReadDate)) {
        // Read today - streak is at least 1
        streak = Math.max(settings.currentStreak || 0, 1);
      } else if (isYesterday(lastReadDate)) {
        // Read yesterday, streak is still valid (will increment when they read today)
        streak = settings.currentStreak || 1;
      } else {
        // Streak broken - more than 1 day since last read
        streak = 0;
      }
    }

    return {
      surahsCompleted,
      versesRead,
      percentComplete,
      versesPercent,
      streak,
      lastRead: settings.lastSurah ? surahList.find(s => s.id === settings.lastSurah) : null
    };
  }, [settings]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          Your Progress
        </h3>
        <Link to="/quran" className="text-sm text-primary hover:underline">
          Continue Reading →
        </Link>
      </div>

      {/* Progress Stats Grid */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="p-3 rounded-xl bg-muted text-center">
          <Book className="w-5 h-5 mx-auto mb-1 text-primary" />
          <p className="text-xl font-bold text-foreground">{stats.surahsCompleted}</p>
          <p className="text-xs text-muted-foreground">Surahs Read</p>
        </div>
        <div className="p-3 rounded-xl bg-muted text-center">
          <Target className="w-5 h-5 mx-auto mb-1 text-gold" />
          <p className="text-xl font-bold text-foreground">{stats.versesRead.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Verses</p>
        </div>
        <div className="p-3 rounded-xl bg-muted text-center">
          <Trophy className="w-5 h-5 mx-auto mb-1 text-[hsl(var(--gold))]" />
          <p className="text-xl font-bold text-foreground">{stats.streak}</p>
          <p className="text-xs text-muted-foreground">Day Streak</p>
        </div>
      </div>

      {/* Quran Completion Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Quran Completion</span>
          <span className="font-medium text-foreground">{stats.percentComplete}%</span>
        </div>
        <Progress value={stats.percentComplete} className="h-2" />
        <p className="text-xs text-muted-foreground">
          {stats.surahsCompleted} of {TOTAL_SURAHS} Surahs • {stats.versesRead.toLocaleString()} of {TOTAL_VERSES.toLocaleString()} verses
        </p>
      </div>

      {/* Continue Reading */}
      {stats.lastRead && (
        <Link
          to={`/quran/${stats.lastRead.id}`}
          className="mt-4 p-3 rounded-xl bg-muted flex items-center justify-between hover:bg-accent transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground text-sm font-semibold">
              {stats.lastRead.id}
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">{stats.lastRead.name}</p>
              <p className="text-xs text-muted-foreground">
                Verse {settings.lastVerse || 1} of {stats.lastRead.versesCount}
              </p>
            </div>
          </div>
          <p className="font-amiri text-primary">{stats.lastRead.arabicName}</p>
        </Link>
      )}
    </motion.div>
  );
}
