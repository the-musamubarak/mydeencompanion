import { openShare } from '@/components/ShareSheet';
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Share2, Copy, ChevronLeft, ChevronRight, BookOpen, Quote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { updateWidgets } from '@/services/widgetBridge';
import { toast } from '@/hooks/use-toast';
import { hadithCategories } from '@/data/hadithData';
import { loadSurahExtras } from '@/services/quranDataService';
import { getSurahMeta } from '@/services/quranService';
import { getTranslation, langClass, loadTranslation, translationCredit, withoutMarks } from '@/services/translations';
import { cn } from '@/lib/utils';

interface DailyVerseProps {
  type: 'verse' | 'hadith';
  /** 'open': no card, a quiet section under a hairline, as on Today. */
  variant?: 'card' | 'open';
  /** The reader's chosen translation, for verses. */
  translationId?: string;
}

interface DailyItem {
  arabic: string;
  transliteration: string;
  translation: string;
  reference: string;
  /** Where the translation comes from */
  source?: string;
  /** Pickthall's text (public domain) for the Android widget, which has no room for a source line */
  widgetText?: string;
}

// Well-known verses to rotate through. Text, translation and transliteration are read from the app's own data,
// so nothing here is typed by hand.
const VERSE_KEYS = [
  '1:1', '1:5', '2:45', '2:152', '2:153', '2:186', '2:201', '3:8', '3:139', '4:28', '7:56', '8:46', '11:88', '13:28',
  '14:7', '16:128', '18:10', '20:114', '21:83', '21:87', '29:69', '31:17', '33:3', '40:60', '47:7', '49:13', '93:5',
  '94:5', '94:6',
];
const MAX_TRANSLATION_CHARS = 220; // keep the card compact

async function loadVerseItems(translationId?: string): Promise<DailyItem[]> {
  const chosen = getTranslation(translationId);
  const surahs = [...new Set(VERSE_KEYS.map((k) => Number(k.split(':')[0])))];
  const loaded = new Map(await Promise.all(surahs.map(async (n) => [n, await loadSurahExtras(n)] as const)));
  const meanings = new Map(await Promise.all(surahs.map(async (n) => [n, await loadTranslation(chosen.id, n)] as const)));
  return VERSE_KEYS.flatMap((key) => {
    const [surah, ayah] = key.split(':').map(Number);
    const verse = loaded.get(surah)?.[ayah];
    // Measured on one fixed translation, so the verse of the day is the same in every language
    if (!verse || verse.en.length > MAX_TRANSLATION_CHARS) return [];
    return [
      {
        arabic: verse.a,
        transliteration: verse.tr.filter((_, i) => i % 2 === 0).join(''),
        translation: withoutMarks(meanings.get(surah)?.[ayah - 1]?.text ?? verse.en),
        reference: `${getSurahMeta(surah)?.name ?? 'Surah ' + surah} ${key}`,
        source: translationCredit(chosen),
        widgetText: verse.en,
      },
    ];
  });
}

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

export function DailyWidget({ type, variant = 'card', translationId }: DailyVerseProps) {
  const [index, setIndex] = useState(0);
  const [todayIndex, setTodayIndex] = useState(0);

  const [verseItems, setVerseItems] = useState<DailyItem[]>([]);
  useEffect(() => {
    if (type !== 'verse') return;
    let cancelled = false;
    loadVerseItems(translationId)
      .then((v) => !cancelled && setVerseItems(v))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [type, translationId]);

  // Get content based on type
  const items = useMemo<DailyItem[]>(() => {
    if (type === 'verse') return verseItems;
    // For hadith, flatten all categories
    const allHadiths = hadithCategories.flatMap((cat) => cat.hadiths);
    return allHadiths.slice(0, 10).map((h) => ({
      arabic: h.arabic,
      transliteration: h.transliteration,
      translation: h.translation,
      reference: `${h.source} - ${h.narrator}`,
    }));
  }, [type, verseItems]);

  // Set initial index based on seeded random (changes at midnight)
  useEffect(() => {
    const seed = getTodaySeed() + (type === 'hadith' ? 1000 : 0); // Different seed for verse vs hadith
    const randomIndex = Math.floor(seededRandom(seed) * items.length);
    setIndex(randomIndex);
    setTodayIndex(randomIndex);
  }, [items.length, type]);

  const currentItem = items[index];
  const lang = type === 'verse' ? getTranslation(translationId).lang : undefined;

  // Keep the Android "Ayah of the day" widget in sync with today's verse
  useEffect(() => {
    if (type !== 'verse') return;
    const today = items[todayIndex];
    if (today) updateWidgets({ ayahArabic: today.arabic, ayahTranslation: today.widgetText ?? today.translation, ayahRef: today.reference });
  }, [type, items, todayIndex]);

  const nextItem = () => setIndex((i) => (i + 1) % items.length);
  const prevItem = () => setIndex((i) => (i - 1 + items.length) % items.length);

  const copyToClipboard = () => {
    const text = `${currentItem.arabic}\n\n${currentItem.transliteration}\n\n${currentItem.translation}\n\n— ${currentItem.reference}${currentItem.source ? `\n${currentItem.source}` : ''}`;
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied', description: `${type === 'verse' ? 'Verse' : 'Hadith'} copied to clipboard` });
  };

  const share = () => {
    const text = `${currentItem.arabic}\n\n${currentItem.transliteration}\n\n${currentItem.translation}\n\n— ${currentItem.reference}${currentItem.source ? `\n${currentItem.source}` : ''}`;
    openShare({ kind: type === 'verse' ? 'Quran' : 'Hadith', arabic: currentItem.arabic, translation: currentItem.translation, reference: currentItem.reference, note: currentItem.source, text });
  };

  if (!currentItem) {
    return variant === 'open' ? (
      <div className="h-40 animate-pulse rounded-2xl bg-muted/60" aria-busy="true" aria-label="Loading" />
    ) : (
      <div className="card-premium min-h-[260px]" aria-busy="true" aria-label="Loading" />
    );
  }

  if (variant === 'open') {
    return (
      <section className="border-t border-border pt-5" aria-labelledby="votd-title">
        <div className="flex items-baseline justify-between text-sm text-muted-foreground">
          <h2 id="votd-title" className="text-sm font-normal tracking-normal">
            {type === 'verse' ? 'Verse for today' : 'Hadith for today'}
          </h2>
          <div className="flex gap-1">
            <button type="button" onClick={nextItem} className="min-h-11 px-2 font-medium text-lapis">Another</button>
            <button type="button" onClick={share} className="min-h-11 px-2 font-medium text-lapis">Share</button>
          </div>
        </div>
        <p lang="ar" dir="rtl" className="mt-1 text-right font-quran text-[1.6rem] leading-[1.95] text-foreground">
          {currentItem.arabic}
        </p>
        <p lang={lang} className={cn('mt-2 text-[0.95rem] leading-relaxed text-muted-foreground', lang && langClass(lang))}>{currentItem.translation}</p>
        <p className="mt-2 text-sm font-medium text-lapis">{currentItem.reference}</p>
        {currentItem.source && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{currentItem.source}</p>}
      </section>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card-premium relative overflow-hidden ${type === 'verse' ? 'p-6' : 'p-5'}`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-mint/80 to-transparent" />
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
        <h3 className="relative font-semibold text-foreground flex items-center gap-2">
          {type === 'verse' ? (
            <>
              <BookOpen className="w-4 h-4 text-primary" />
              Today's Verse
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
