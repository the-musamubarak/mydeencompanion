import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Share2, Copy, ChevronLeft, ChevronRight, BookOpen, Quote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { updateWidgets } from '@/services/widgetBridge';
import { toast } from '@/hooks/use-toast';
import { hadithCategories } from '@/data/hadithData';

interface DailyVerseProps {
  type: 'verse' | 'hadith';
}

// Sample daily verses with Arabic, transliteration, and translation
const dailyVerses = [
  {
    arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    transliteration: 'Bismillahir Rahmanir Raheem',
    translation: 'In the name of Allah, the Most Gracious, the Most Merciful.',
    reference: 'Al-Fatihah 1:1'
  },
  {
    arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    transliteration: 'Inna ma\'al \'usri yusra',
    translation: 'Indeed, with hardship comes ease.',
    reference: 'Ash-Sharh 94:6'
  },
  {
    arabic: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا',
    transliteration: 'Wa man yattaqillaha yaj\'al lahu makhraja',
    translation: 'And whoever fears Allah - He will make for him a way out.',
    reference: 'At-Talaq 65:2'
  },
  {
    arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ',
    transliteration: 'Fadhkuruni adhkurkum',
    translation: 'So remember Me; I will remember you.',
    reference: 'Al-Baqarah 2:152'
  },
  {
    arabic: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
    transliteration: 'Wa qur rabbi zidni ilma',
    translation: 'And say, "My Lord, increase me in knowledge."',
    reference: 'Ta-Ha 20:114'
  },
  {
    arabic: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    transliteration: 'Innallaha ma\'as sabireen',
    translation: 'Indeed, Allah is with the patient.',
    reference: 'Al-Baqarah 2:153'
  },
  {
    arabic: 'وَتَوَكَّلْ عَلَى اللَّهِ ۚ وَكَفَىٰ بِاللَّهِ وَكِيلًا',
    transliteration: 'Wa tawakkal \'alallah wa kafa billahi wakeela',
    translation: 'And rely upon Allah; and sufficient is Allah as Disposer of affairs.',
    reference: 'Al-Ahzab 33:3'
  },
];

// Seeded random number generator based on date
function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Get today's date as a seed (changes at midnight)
function getTodaySeed() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  // Create a unique seed for today
  return year * 10000 + month * 100 + day;
}

export function DailyWidget({ type }: DailyVerseProps) {
  const [index, setIndex] = useState(0);
  const [todayIndex, setTodayIndex] = useState(0);

  // Get content based on type
  const items = useMemo(() => {
    if (type === 'verse') {
      return dailyVerses;
    }
    // For hadith, flatten all categories
    const allHadiths = hadithCategories.flatMap(cat => cat.hadiths);
    return allHadiths.slice(0, 10).map(h => ({
      arabic: h.arabic,
      transliteration: h.transliteration,
      translation: h.translation,
      reference: `${h.source} - ${h.narrator}`
    }));
  }, [type]);

  // Set initial index based on seeded random (changes at midnight)
  useEffect(() => {
    const seed = getTodaySeed() + (type === 'hadith' ? 1000 : 0); // Different seed for verse vs hadith
    const randomIndex = Math.floor(seededRandom(seed) * items.length);
    setIndex(randomIndex);
    setTodayIndex(randomIndex);
  }, [items.length, type]);

  const currentItem = items[index];

  // Keep the Android "Ayah of the day" widget in sync with today's verse
  useEffect(() => {
    if (type !== 'verse') return;
    const today = items[todayIndex];
    if (today) updateWidgets({ ayahArabic: today.arabic, ayahTranslation: today.translation, ayahRef: today.reference });
  }, [type, items, todayIndex]);

  const nextItem = () => setIndex((i) => (i + 1) % items.length);
  const prevItem = () => setIndex((i) => (i - 1 + items.length) % items.length);

  const copyToClipboard = () => {
    const text = `${currentItem.arabic}\n\n${currentItem.transliteration}\n\n${currentItem.translation}\n\n— ${currentItem.reference}`;
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied', description: `${type === 'verse' ? 'Verse' : 'Hadith'} copied to clipboard` });
  };

  const share = async () => {
    const text = `${currentItem.arabic}\n\n${currentItem.transliteration}\n\n${currentItem.translation}\n\n— ${currentItem.reference}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `Daily ${type === 'verse' ? 'Verse' : 'Hadith'}`, text });
      } catch {
        // User dismissed the share sheet; nothing to do.
      }
    } else {
      copyToClipboard();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`gradient-border islamic-pattern relative overflow-hidden ${type === 'verse' ? 'p-6' : 'p-5'}`}
    >
      <div className="pointer-events-none absolute -top-12 -left-12 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-12 -right-12 h-40 w-40 rounded-full bg-gold/15 blur-3xl" />
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-32 h-32 opacity-5">
        {type === 'verse' ? (
          <BookOpen className="w-full h-full" />
        ) : (
          <Quote className="w-full h-full" />
        )}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          {type === 'verse' ? (
            <>
              <BookOpen className="w-4 h-4 text-primary" />
              Ayah of the Day
            </>
          ) : (
            <>
              <Quote className="w-4 h-4 text-gold" />
              Hadith of the Day
            </>
          )}
        </h3>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={prevItem}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={nextItem}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <p className="arabic-large text-center text-foreground mb-4 leading-[2.1]">
            {currentItem.arabic}
          </p>
          <p className="text-center text-muted-foreground italic mb-2 text-sm">
            {currentItem.transliteration}
          </p>
          <p className="text-center text-foreground">
            {currentItem.translation}
          </p>
          <p className="text-center text-sm text-primary mt-3 font-medium">
            — {currentItem.reference}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Actions */}
      <div className="flex items-center justify-center gap-2 mt-4">
        <Button variant="ghost" size="sm" onClick={copyToClipboard}>
          <Copy className="w-4 h-4 mr-1" />
          Copy
        </Button>
        <Button variant="ghost" size="sm" onClick={share}>
          <Share2 className="w-4 h-4 mr-1" />
          Share
        </Button>
        <Button variant="ghost" size="sm" onClick={nextItem}>
          <RefreshCw className="w-4 h-4 mr-1" />
          Next
        </Button>
      </div>
    </motion.div>
  );
}
