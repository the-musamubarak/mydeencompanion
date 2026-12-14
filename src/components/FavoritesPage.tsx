import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Book, BookOpen, Trash2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { surahList } from '@/services/quranService';
import { allHadiths } from '@/data/hadithData';
import { UserSettings } from '@/hooks/useLocalStorage';

interface FavoritesPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

export function FavoritesPage({ settings, onUpdateSettings }: FavoritesPageProps) {
  const navigate = useNavigate();
  const favoriteSurahs = settings.favoriteSurahs || [];
  const favoriteHadiths = settings.favoriteHadiths || [];

  const favoritesSurahData = surahList.filter(s => favoriteSurahs.includes(s.id));
  const favoritesHadithData = allHadiths.filter(h => favoriteHadiths.includes(h.id));

  const removeFavoriteSurah = (surahId: number) => {
    onUpdateSettings({
      ...settings,
      favoriteSurahs: favoriteSurahs.filter(id => id !== surahId)
    });
  };

  const removeFavoriteHadith = (hadithId: number) => {
    onUpdateSettings({
      ...settings,
      favoriteHadiths: favoriteHadiths.filter(id => id !== hadithId)
    });
  };

  const isEmpty = favoritesSurahData.length === 0 && favoritesHadithData.length === 0;

  return (
    <div className="min-h-screen page-backdrop pb-28">
      {/* Header */}
      <div className="p-4 pt-8 border-b border-border">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Go back">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Favorites</h1>
            <p className="text-muted-foreground">Your saved items</p>
          </div>
        </div>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center p-8 mt-20">
          <Heart className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <p className="text-muted-foreground text-center">
            No favorites yet. Start by adding surahs or hadiths to your favorites!
          </p>
        </div>
      ) : (
        <div className="p-4 space-y-6">
          {/* Favorite Surahs */}
          {favoritesSurahData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Book className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">Surahs</h2>
                <span className="text-sm text-muted-foreground">({favoritesSurahData.length})</span>
              </div>
              <div className="space-y-2">
                {favoritesSurahData.map((surah) => (
                  <div
                    key={surah.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-card border border-border/70 shadow-card"
                  >
                    <Link
                      to={`/quran/${surah.id}`}
                      className="flex items-center gap-4 flex-1"
                    >
                      <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground font-semibold text-sm">
                        {surah.id}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{surah.name}</p>
                        <p className="text-sm text-muted-foreground">{surah.englishName}</p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-2">
                      <p className="font-amiri text-lg text-primary">{surah.arabicName}</p>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFavoriteSurah(surah.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Favorite Hadiths */}
          {favoritesHadithData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">Hadiths</h2>
                <span className="text-sm text-muted-foreground">({favoritesHadithData.length})</span>
              </div>
              <div className="space-y-3">
                {favoritesHadithData.map((hadith) => (
                  <div
                    key={hadith.id}
                    className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs">
                        {hadith.category}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFavoriteHadith(hadith.id)}
                        className="text-muted-foreground hover:text-destructive -mt-1 -mr-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="font-amiri text-right text-foreground leading-relaxed mb-2" dir="rtl">
                      {hadith.arabic}
                    </p>
                    <p className="text-sm text-muted-foreground">{hadith.translation}</p>
                    <p className="text-xs text-primary mt-2">{hadith.source}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
