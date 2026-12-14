import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronRight, Star, BookOpen, Layers, Heart } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { surahList } from '@/services/quranService';
import { UserSettings } from '@/hooks/useLocalStorage';
import { ReadingGoals } from '@/components/ReadingGoals';

interface QuranListPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

export function QuranListPage({ settings, onUpdateSettings }: QuranListPageProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSurahs = surahList.filter(
    (surah) =>
      surah.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      surah.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      surah.arabicName.includes(searchQuery)
  );

  const isBookmarked = (surahId: number) => {
    return settings.bookmarkedVerses.some((b) => b.surahId === surahId);
  };

  const lastReadSurah = settings.lastSurah ? surahList.find(s => s.id === settings.lastSurah) : null;

  return (
    <div className="min-h-screen page-backdrop pb-28">
      {/* Header */}
      <div className="sticky top-0 z-40 glass-nav border-b border-border/60">
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-foreground">القرآن الكريم</h1>
            <div className="flex items-center gap-2">
              <Link to="/favorites" aria-label="Open favorites">
                <Button variant="outline" size="icon" className="h-9 w-9 text-destructive">
                  <Heart className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/juz">
                <Button variant="outline" size="sm" className="gap-2">
                  <Layers className="w-4 h-4" />
                  Browse by Juz
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search surah..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 bg-card border-border"
            />
          </div>
        </div>
      </div>

      {/* Reading Goals Section */}
      {!searchQuery && (
        <div className="p-4 pb-0">
          <div className="p-4 rounded-2xl bg-card border border-border/70 shadow-card">
            <ReadingGoals settings={settings} onUpdateSettings={onUpdateSettings} />
          </div>
        </div>
      )}

      {/* Continue Reading */}
      {lastReadSurah && !searchQuery && (
        <div className="p-4 pb-0">
          <Link
            to={`/quran/${lastReadSurah.id}`}
            className="flex items-center gap-4 p-4 rounded-xl bg-primary/10 border border-primary/30"
          >
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-primary font-medium">Continue Reading</p>
              <p className="font-semibold text-foreground">{lastReadSurah.name}</p>
              <p className="text-xs text-muted-foreground">Verse {settings.lastVerse || 1}</p>
            </div>
            <p className="font-amiri text-xl text-primary">{lastReadSurah.arabicName}</p>
            <ChevronRight className="w-5 h-5 text-primary" />
          </Link>
        </div>
      )}

      {/* Surah List */}
      <div className="p-4 space-y-2">
        <AnimatePresence>
          {filteredSurahs.map((surah, index) => (
            <motion.div
              key={surah.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: Math.min(index * 0.02, 0.5) }}
            >
              <Link
                to={`/quran/${surah.id}`}
                className="flex items-center justify-between p-4 rounded-2xl bg-card border border-border/70 shadow-card card-hover"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                      <span className="text-primary-foreground font-bold">{surah.id}</span>
                    </div>
                    {isBookmarked(surah.id) && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-secondary flex items-center justify-center">
                        <Star className="w-2.5 h-2.5 text-secondary-foreground" fill="currentColor" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{surah.name}</p>
                    <p className="text-sm text-muted-foreground">{surah.englishName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                        {surah.revelationType}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {surah.versesCount} verses
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <p className="font-amiri text-xl text-primary">{surah.arabicName}</p>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredSurahs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No surahs found</p>
          </div>
        )}
      </div>
    </div>
  );
}