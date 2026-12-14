import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronRight, BookOpen, ArrowLeft, Layers } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { juzList, JuzInfo } from '@/data/juzData';
import { surahList } from '@/services/quranService';
import { UserSettings } from '@/hooks/useLocalStorage';

interface JuzListPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

export function JuzListPage({ settings }: JuzListPageProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredJuz = juzList.filter(
    (juz) =>
      juz.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      juz.arabicName.includes(searchQuery) ||
      juz.number.toString().includes(searchQuery)
  );

  const getSurahName = (surahId: number) => {
    const surah = surahList.find(s => s.id === surahId);
    return surah?.name || '';
  };

  const getSurahArabicName = (surahId: number) => {
    const surah = surahList.find(s => s.id === surahId);
    return surah?.arabicName || '';
  };

  // Get surahs in a specific Juz
  const getSurahsInJuz = (juz: JuzInfo) => {
    const surahs: number[] = [];
    for (let i = juz.startSurah; i <= juz.endSurah; i++) {
      surahs.push(i);
    }
    return surahs;
  };

  return (
    <div className="min-h-screen page-backdrop pb-28">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/quran')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Layers className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">Browse by Juz</h1>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search juz..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 bg-card border-border"
            />
          </div>
        </div>
      </div>

      {/* Juz List */}
      <div className="p-4 space-y-3">
        <AnimatePresence>
          {filteredJuz.map((juz, index) => (
            <motion.div
              key={juz.number}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: Math.min(index * 0.02, 0.5) }}
            >
              <Link
                to={`/quran/${juz.startSurah}`}
                className="block p-4 rounded-2xl bg-card border border-border/70 shadow-card card-hover"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-foreground font-bold text-lg">{juz.number}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{juz.name}</p>
                      <p className="text-sm text-muted-foreground mb-2">Juz {juz.number}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                          {getSurahName(juz.startSurah)} : {juz.startAyah}
                        </span>
                        <span className="text-xs text-muted-foreground">→</span>
                        <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full">
                          {getSurahName(juz.endSurah)} : {juz.endAyah}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="font-amiri text-xl text-primary">{juz.arabicName}</p>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredJuz.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No juz found</p>
          </div>
        )}
      </div>
    </div>
  );
}
