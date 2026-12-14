import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, BookOpen, Heart, Share2, Copy, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { hadithCategories, Hadith, HadithCategory } from '@/data/hadithData';
import { UserSettings } from '@/hooks/useLocalStorage';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { ShareMenu } from '@/components/ShareMenu';

interface HadithPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

export function HadithPage({ settings, onUpdateSettings }: HadithPageProps) {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<HadithCategory>(hadithCategories[0]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [shareContent, setShareContent] = useState<{ text: string; title: string } | null>(null);

  const currentHadith = selectedCategory.hadiths[currentIndex];

  const goNext = () => {
    if (currentIndex < selectedCategory.hadiths.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleCategoryChange = (category: HadithCategory) => {
    setSelectedCategory(category);
    setCurrentIndex(0);
  };

  const copyHadith = (hadith: Hadith) => {
    const text = `${hadith.arabic}\n\n${hadith.transliteration}\n\n${hadith.translation}\n\n— ${hadith.source}`;
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Hadith copied to clipboard"
    });
  };

  const shareHadith = (hadith: Hadith) => {
    const text = `${hadith.arabic}\n\n${hadith.translation}\n\n— ${hadith.source}`;
    setShareContent({
      text,
      title: `Hadith - ${selectedCategory.name}`
    });
  };

  const isFavorite = (hadithId: number) => {
    return settings.favoriteHadiths?.includes(hadithId) || false;
  };

  const toggleFavorite = (hadithId: number) => {
    const favorites = settings.favoriteHadiths || [];
    const newFavorites = isFavorite(hadithId)
      ? favorites.filter(id => id !== hadithId)
      : [...favorites, hadithId];
    
    onUpdateSettings({
      ...settings,
      favoriteHadiths: newFavorites
    });
  };

  // Handle touch/swipe
  const handleTouchStart = useRef<number>(0);
  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = handleTouchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  return (
    <div className="min-h-screen page-backdrop pb-28">
      {/* Header */}
      <div className="sticky top-0 z-40 glass-nav border-b border-border/60">
        <div className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Hadith</h1>
              <p className="text-sm text-muted-foreground">Sayings of Prophet <span className="font-amiri">ﷺ</span></p>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar">
            {hadithCategories.map(category => (
              <button
                key={category.id}
                onClick={() => handleCategoryChange(category)}
                className={cn(
                  'px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all',
                  selectedCategory.id === category.id
                    ? 'gradient-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                )}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hadith Card with Swipe */}
      <div 
        ref={containerRef}
        className="p-4"
        onTouchStart={(e) => { handleTouchStart.current = e.touches[0].clientX; }}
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
              disabled={currentIndex === selectedCategory.hadiths.length - 1}
              className="h-12 w-12 rounded-full bg-background/80 backdrop-blur-sm shadow-lg disabled:opacity-30"
            >
              <ChevronRight className="w-6 h-6" />
            </Button>
          </div>

          {/* Hadith Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHadith.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="mx-8"
            >
              <div className="bg-card rounded-card border border-border/70 shadow-card p-6 min-h-[400px] flex flex-col">
                {/* Category Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    {selectedCategory.arabicName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {currentIndex + 1} / {selectedCategory.hadiths.length}
                  </span>
                </div>

                {/* Arabic Text */}
                <p className="font-amiri text-xl text-right text-foreground leading-loose mb-4" dir="rtl">
                  {currentHadith.arabic}
                </p>

                {/* Transliteration */}
                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-1">Transliteration</p>
                  <p className="text-sm text-foreground italic">{currentHadith.transliteration}</p>
                </div>

                {/* Translation */}
                <div className="mb-4 flex-1">
                  <p className="text-xs text-muted-foreground mb-1">Translation</p>
                  <p className="text-foreground">{currentHadith.translation}</p>
                </div>

                {/* Source & Narrator */}
                <div className="border-t border-border pt-4 mt-auto">
                  <p className="text-sm text-primary font-medium">{currentHadith.source}</p>
                  {currentHadith.narrator && (
                    <p className="text-xs text-muted-foreground">Narrated by {currentHadith.narrator}</p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-center gap-4 mt-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleFavorite(currentHadith.id)}
                    className={cn(
                      "rounded-full",
                      isFavorite(currentHadith.id) && "text-destructive"
                    )}
                  >
                    <Heart className={cn("w-5 h-5", isFavorite(currentHadith.id) && "fill-current")} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => copyHadith(currentHadith)}
                    className="rounded-full"
                  >
                    <Copy className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => shareHadith(currentHadith)}
                    className="rounded-full"
                  >
                    <Share2 className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Progress Dots */}
        <div className="flex justify-center gap-1.5 mt-4">
          {selectedCategory.hadiths.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={cn(
                "w-2 h-2 rounded-full transition-all",
                index === currentIndex
                  ? "bg-primary w-6"
                  : "bg-muted-foreground/30"
              )}
            />
          ))}
        </div>
      </div>

      {/* Swipe Hint */}
      <p className="text-center text-xs text-muted-foreground mt-2">
        Swipe or use arrows to navigate
      </p>

      {/* Share Menu */}
      <ShareMenu
        isOpen={!!shareContent}
        onClose={() => setShareContent(null)}
        content={shareContent || { text: '', title: '' }}
      />
    </div>
  );
}
