import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, Heart } from 'lucide-react';
import { QuranIcon, HadithIcon, PrayerIcon, QiblaIcon, SunriseIcon, CrescentIcon, CalendarCrescentIcon, TasbeehIcon } from '@/components/icons/IslamicIcons';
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
    icon: QuranIcon,
    title: 'Read Quran',
    subtitle: 'Continue reading',
  },
  {
    to: '/hadith',
    icon: HadithIcon,
    title: 'Hadith',
    subtitle: 'Prophet\'s sayings',
  },
  {
    to: '/prayer-times',
    icon: PrayerIcon,
    title: 'Prayer Times',
    subtitle: 'Salah schedule',
  },
  {
    to: '/qibla',
    icon: QiblaIcon,
    title: 'Qibla',
    subtitle: 'Find direction',
  },
  {
    to: '/azkar?type=morning',
    icon: SunriseIcon,
    title: 'Morning Azkar',
    subtitle: 'Start your day',
  },
  {
    to: '/azkar?type=evening',
    icon: CrescentIcon,
    title: 'Evening Azkar',
    subtitle: 'End your day',
  },
  {
    to: '/calendar',
    icon: CalendarCrescentIcon,
    title: 'Islamic Calendar',
    subtitle: 'Hijri dates',
  },
  {
    to: '/tasbeeh',
    icon: TasbeehIcon,
    title: 'Tasbeeh',
    subtitle: 'Count your dhikr',
  },
  {
    to: '/favorites',
    icon: Heart,
    title: 'Favorites',
    subtitle: 'Saved items',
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
    <div className="min-h-screen page-backdrop pb-32">
      {/* Streak Celebration Modal */}
      {showCelebration && (
        <StreakCelebration streak={streak} onClose={closeCelebration} />
      )}

      <GreetingHeader name={settings.name} hijriAdjustment={settings.hijriAdjustment} />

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
        <div className="premium-section-header">
          <h2 className="text-title">Explore</h2>
          <span className="text-xs text-muted-foreground">Quick access</span>
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-3">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.to}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link
                to={action.to}
                className="group premium-card flex min-h-24 flex-col items-center justify-center gap-2.5 p-3 text-center card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="premium-icon-shell h-11 w-11 rounded-2xl text-primary transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105">
                  <action.icon className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" />
                </div>
                <h3 className="max-w-full text-xs font-semibold leading-[1.25] text-foreground">{action.title}</h3>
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
                className="flex items-center justify-between p-4 rounded-2xl bg-card border border-border/70 shadow-card card-hover"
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
