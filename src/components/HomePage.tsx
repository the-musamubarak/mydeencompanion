import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Book, Sun, Moon as MoonIcon, Bookmark, ChevronRight, BookOpen, Heart, Clock, Compass, Calendar } from 'lucide-react';
import { GreetingHeader } from '@/components/GreetingHeader';
import { DailyWidget } from '@/components/DailyWidget';
import { NextPrayerCard } from '@/components/NextPrayerCard';
import { GoalRing } from '@/components/GoalRing';
import { ReadingProgressTracker } from '@/components/ReadingProgressTracker';
import { StreakCelebration, useStreakCelebration } from '@/components/StreakCelebration';
import { surahList } from '@/services/quranService';
import { UserSettings } from '@/hooks/useLocalStorage';

interface HomePageProps {
  settings: UserSettings;
}

const quickActions = [
  {
    to: '/quran',
    icon: Book,
    title: 'Read Quran',
    subtitle: 'Continue reading',
    gradient: 'from-primary to-emerald-light',
  },
  {
    to: '/hadith',
    icon: BookOpen,
    title: 'Hadith',
    subtitle: 'Prophet\'s sayings',
    gradient: 'from-blue-500 to-blue-700',
  },
  {
    to: '/prayer-times',
    icon: Clock,
    title: 'Prayer Times',
    subtitle: 'Salah schedule',
    gradient: 'from-violet-500 to-purple-700',
  },
  {
    to: '/qibla',
    icon: Compass,
    title: 'Qibla',
    subtitle: 'Find direction',
    gradient: 'from-teal-500 to-cyan-700',
  },
  {
    to: '/azkar?type=morning',
    icon: Sun,
    title: 'Morning Azkar',
    subtitle: 'Start your day',
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    to: '/azkar?type=evening',
    icon: MoonIcon,
    title: 'Evening Azkar',
    subtitle: 'End your day',
    gradient: 'from-indigo-500 to-purple-600',
  },
  {
    to: '/calendar',
    icon: Calendar,
    title: 'Islamic Calendar',
    subtitle: 'Hijri dates',
    gradient: 'from-rose-500 to-pink-600',
  },
  {
    to: '/tasbeeh',
    icon: Bookmark,
    title: 'Tasbeeh',
    subtitle: 'Count your dhikr',
    gradient: 'from-lime-500 to-green-700',
  },
  {
    to: '/favorites',
    icon: Heart,
    title: 'Favorites',
    subtitle: 'Saved items',
    gradient: 'from-red-500 to-pink-500',
  },
];

export function HomePage({ settings }: HomePageProps) {
  // Get last read surah
  const lastSurah = settings.lastSurah 
    ? surahList.find(s => s.id === settings.lastSurah) 
    : null;

  // Get recently read surahs (excluding current last read)
  const recentlyRead = (settings.recentlyReadSurahs || [])
    .filter(id => id !== settings.lastSurah)
    .slice(0, 5)
    .map(id => surahList.find(s => s.id === id))
    .filter(Boolean);

  // Streak celebration
  const { showCelebration, closeCelebration, streak } = useStreakCelebration(
    settings.currentStreak || 0,
    settings.lastReadDate || null
  );

  return (
    <div className="min-h-screen page-backdrop pb-28">
      {/* Streak Celebration Modal */}
      {showCelebration && (
        <StreakCelebration streak={streak} onClose={closeCelebration} />
      )}

      <GreetingHeader name={settings.name} />

      {/* Hero: next prayer countdown */}
      <div className="px-4 mb-4">
        <NextPrayerCard settings={settings} />
      </div>

      {/* Hero: ayah of the day */}
      <div className="px-4 mb-4">
        <DailyWidget type="verse" />
      </div>

      {/* Today's goal + streak */}
      <div className="px-4 mb-6">
        <GoalRing settings={settings} />
      </div>

      {/* Quick Actions Grid */}
      <div className="px-4 mb-6">
        <h2 className="text-label mb-3 px-1">Explore</h2>
        <div className="grid grid-cols-3 gap-3">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.to}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link
                to={action.to}
                className="flex flex-col items-center gap-2 p-3 rounded-card bg-card border border-border/70 shadow-card card-hover text-center active:scale-95 transition-transform"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${action.gradient} flex items-center justify-center shadow-soft`}>
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xs font-semibold leading-tight text-foreground">{action.title}</h3>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Continue Reading Section */}
      {lastSurah && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="px-4 mb-6"
        >
          <h2 className="text-lg font-semibold mb-3 text-foreground">Continue Reading</h2>
          <Link
            to={`/quran/${lastSurah.id}`}
            className="block p-4 rounded-2xl gradient-card border border-border card-hover"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-amiri text-primary mb-1">{lastSurah.arabicName}</p>
                <p className="font-medium text-foreground">{lastSurah.name}</p>
                <p className="text-sm text-muted-foreground">{lastSurah.englishName}</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-right mr-2">
                  <p className="text-sm text-muted-foreground">Verse {settings.lastVerse || 1}</p>
                  <p className="text-xs text-muted-foreground">{lastSurah.versesCount} verses</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </Link>
        </motion.div>
      )}

      {/* Recently Read */}
      {recentlyRead.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="px-4 mb-6"
        >
          <h2 className="text-lg font-semibold mb-3 text-foreground">Recently Read</h2>
          <div className="space-y-2">
            {recentlyRead.map((surah) => surah && (
              <Link
                key={surah.id}
                to={`/quran/${surah.id}`}
                className="flex items-center justify-between p-4 rounded-xl bg-card border border-border card-hover"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground font-semibold text-sm">
                    {surah.id}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{surah.name}</p>
                    <p className="text-sm text-muted-foreground">{surah.englishName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-amiri text-lg text-primary">{surah.arabicName}</p>
                  <p className="text-xs text-muted-foreground">{surah.versesCount} verses</p>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Reading Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="px-4 mt-6"
      >
        <ReadingProgressTracker settings={settings} />
      </motion.div>

      {/* Daily Hadith */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="px-4 mt-6 mb-6"
      >
        <DailyWidget type="hadith" />
      </motion.div>
    </div>
  );
}
