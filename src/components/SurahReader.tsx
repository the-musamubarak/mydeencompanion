import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Settings2, Minus, Plus, Loader2, AlertCircle, Download, Check, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { loadSurahExtras, TAJWEED_LEGEND, type SurahExtras } from '@/services/quranDataService';
import { spansToParts, DEFAULT_TIMING, type ReciterTiming } from '@/components/reader/readerText';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
  UserSettings,
  ReaderLeading,
  READER_SIZE_BY_FONT,
  READER_LEADING_VALUE,
} from '@/hooks/useLocalStorage';
import { fetchSurah, getSurahMeta, reciters, getAudioUrl, QuranVerse, SurahMeta } from '@/services/quranService';
import { useOfflineAudio } from '@/hooks/useOfflineAudio';
import { useGlobalAudio } from '@/hooks/useGlobalAudio';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { ShareMenu } from '@/components/ShareMenu';
import { SurahHero } from '@/components/reader/SurahHero';
import { DisplayChips, LayerKey } from '@/components/reader/DisplayChips';
import { OrnamentBismillah } from '@/components/reader/OrnamentBismillah';
import { VerseCard } from '@/components/reader/VerseCard';
import { fetchSurahSegments, type VerseSegments } from '@/services/quranSegmentsService';

interface SurahReaderProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

export function SurahReader({ settings, onUpdateSettings }: SurahReaderProps) {
  const { surahId } = useParams();
  const navigate = useNavigate();
  const surahNumber = parseInt(surahId || '1');
  
  const [verses, setVerses] = useState<QuranVerse[]>([]);
  const [surahMeta, setSurahMeta] = useState<SurahMeta | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedReciter, setSelectedReciter] = useState(reciters[0].id);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shareContent, setShareContent] = useState<{ text: string; title: string } | null>(null);
  const [wordSegments, setWordSegments] = useState<VerseSegments>({});
  
  // Global audio
  const { 
    state: audioState, 
    playAyah: globalPlayAyah, 
    togglePlay,
    setReciter
  } = useGlobalAudio();
  
  // Offline audio
  const { state: offlineState, downloadSurah, deleteSurahAudio } = useOfflineAudio();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);
  
  const verseRefs = useRef<{ [key: number]: HTMLElement | null }>({});
  const viewedVerseIds = useRef(new Set<number>());

  const getLocalDateKey = (date = new Date()) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  useEffect(() => {
    viewedVerseIds.current.clear();
    highestVerseRead.current = 0;
  }, [surahNumber]);

  // Check if surah is downloaded
  useEffect(() => {
    const downloaded = offlineState.downloadedSurahs.some(
      s => s.surahNumber === surahNumber && s.reciterId === selectedReciter
    );
    setIsDownloaded(downloaded);
  }, [offlineState.downloadedSurahs, surahNumber, selectedReciter]);

  // Get download progress
  const downloadProgress = offlineState.downloads.find(
    d => d.surahNumber === surahNumber && d.reciterId === selectedReciter
  );

  // Load surah data from API
  // Track settings and callbacks in refs to avoid stale closures and infinite loops
  const settingsRef = useRef(settings);
  const onUpdateSettingsRef = useRef(onUpdateSettings);
  
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  
  useEffect(() => {
    onUpdateSettingsRef.current = onUpdateSettings;
  }, [onUpdateSettings]);

  useEffect(() => {
    const loadSurah = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Get metadata
        const meta = getSurahMeta(surahNumber);
        if (meta) {
          setSurahMeta(meta);
        }
        
        // Fetch full surah with verses
        const surahData = await fetchSurah(surahNumber);
        
        // Map API response to our verse format
        const mappedVerses: QuranVerse[] = surahData.verses.map(v => ({
          id: v.id,
          text: v.text,
          translation: v.translation
        }));
        
        setVerses(mappedVerses);
        
        // Update last read and add to recently read surahs - use ref to get latest settings
        const currentSettings = settingsRef.current;
        const today = getLocalDateKey();
        const recentlyRead = currentSettings.recentlyReadSurahs || [];
        const updatedRecent = [surahNumber, ...recentlyRead.filter(id => id !== surahNumber)].slice(0, 20);
        
        // Update reading sessions
        const sessions = currentSettings.readingSessions || [];
        const existingSessionIndex = sessions.findIndex(s => s.surahId === surahNumber);
        const updatedSessions = [...sessions];
        
        if (existingSessionIndex >= 0) {
          updatedSessions[existingSessionIndex] = {
            ...updatedSessions[existingSessionIndex],
            lastVerse: Math.max(updatedSessions[existingSessionIndex].lastVerse, 1),
            date: today
          };
        } else {
          updatedSessions.push({ surahId: surahNumber, lastVerse: 1, date: today });
        }
        
        // Calculate streak
        let newStreak = currentSettings.currentStreak || 0;
        const lastReadDate = currentSettings.lastReadDate;
        
        if (!lastReadDate) {
          // First time reading
          newStreak = 1;
        } else if (lastReadDate === today) {
          // Already read today, streak stays the same
          newStreak = currentSettings.currentStreak || 1;
        } else {
          // Check if yesterday
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = getLocalDateKey(yesterday);
          
          if (lastReadDate === yesterdayStr) {
            // Consecutive day, increment streak
            newStreak = (currentSettings.currentStreak || 0) + 1;
          } else {
            // Streak broken, start fresh
            newStreak = 1;
          }
        }
        
        onUpdateSettingsRef.current({
          ...currentSettings,
          lastSurah: surahNumber,
          lastVerse: 1,
          recentlyReadSurahs: updatedRecent,
          readingSessions: updatedSessions,
          lastReadDate: today,
          currentStreak: newStreak,
        });
      } catch (err) {
        console.error('Failed to load surah:', err);
        setError('Failed to load surah. Please check your internet connection and try again.');
      } finally {
        setLoading(false);
      }
    };

    loadSurah();
  }, [surahNumber]);

  // Update reciter in global audio when changed
  useEffect(() => {
    setReciter(selectedReciter);
  }, [selectedReciter, setReciter]);

  useEffect(() => {
    let cancelled = false;
    setWordSegments({});
    fetchSurahSegments(surahNumber, selectedReciter).then((segments) => {
      if (!cancelled) setWordSegments(segments ?? {});
    });
    return () => {
      cancelled = true;
    };
  }, [surahNumber, selectedReciter]);

  // Scroll to highlighted verse
  const currentAyah = audioState.currentSurah === surahNumber ? audioState.currentAyah : null;
  
  useEffect(() => {
    if (currentAyah && verseRefs.current[currentAyah]) {
      verseRefs.current[currentAyah]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  }, [currentAyah]);

  // Track verse reading progress with IntersectionObserver
  const highestVerseRead = useRef(0);
  
  useEffect(() => {
    if (verses.length === 0) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const verseId = parseInt(entry.target.getAttribute('data-verse-id') || '0');
            if (verseId > highestVerseRead.current) {
              highestVerseRead.current = verseId;
            }
            if (verseId > 0 && !viewedVerseIds.current.has(verseId)) {
              viewedVerseIds.current.add(verseId);
              const today = getLocalDateKey();
              const currentSettings = settingsRef.current;
              const currentProgress = currentSettings.dailyReadingProgress?.[today] ?? { verses: 0, pages: 0 };
              const nextProgress = {
                ...currentSettings.dailyReadingProgress,
                [today]: {
                  verses: currentProgress.verses + 1,
                  pages: currentProgress.pages + (1 / 15),
                },
              };
              const updatedSettings = {
                ...currentSettings,
                dailyReadingProgress: nextProgress,
              };
              settingsRef.current = updatedSettings;
              onUpdateSettingsRef.current(updatedSettings);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    // Observe all verse elements
    Object.values(verseRefs.current).forEach(el => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [verses]);

  // Save reading progress on unmount or navigation
  useEffect(() => {
    return () => {
      if (highestVerseRead.current > 0) {
        const currentSettings = settingsRef.current;
        const today = getLocalDateKey();
        const sessions = currentSettings.readingSessions || [];
        const existingIdx = sessions.findIndex(s => s.surahId === surahNumber);
        
        const updatedSessions = [...sessions];
        if (existingIdx >= 0) {
          updatedSessions[existingIdx] = {
            ...updatedSessions[existingIdx],
            lastVerse: Math.max(updatedSessions[existingIdx].lastVerse, highestVerseRead.current),
            date: today
          };
        } else {
          updatedSessions.push({ surahId: surahNumber, lastVerse: highestVerseRead.current, date: today });
        }
        
        onUpdateSettingsRef.current({
          ...currentSettings,
          lastVerse: highestVerseRead.current,
          readingSessions: updatedSessions,
        });
      }
    };
  }, [surahNumber]);

  // Play ayah using global audio
  const playAyah = useCallback((ayahNumber: number) => {
    if (!surahMeta) return;
    globalPlayAyah(
      surahNumber,
      ayahNumber,
      surahMeta.name,
      verses.length,
      selectedReciter
    );
  }, [surahNumber, surahMeta, verses.length, selectedReciter, globalPlayAyah]);

  // Download surah for offline
  const handleDownload = useCallback(async () => {
    if (!surahMeta || isDownloading) return;
    
    setIsDownloading(true);
    
    const ayahUrls = verses.map(v => ({
      ayahNumber: v.id,
      url: getAudioUrl(surahNumber, v.id, selectedReciter)
    }));
    
    await downloadSurah(surahNumber, selectedReciter, ayahUrls);
    setIsDownloading(false);
    
    toast({
      title: "Download Complete",
      description: `${surahMeta.name} has been downloaded for offline listening.`
    });
  }, [surahMeta, verses, surahNumber, selectedReciter, isDownloading, downloadSurah]);

  // Delete downloaded surah
  const handleDeleteDownload = useCallback(async () => {
    if (!surahMeta) return;
    
    await deleteSurahAudio(surahNumber, selectedReciter, surahMeta.versesCount);
    
    toast({
      title: "Download Removed",
      description: `${surahMeta.name} has been removed from offline storage.`
    });
  }, [surahMeta, surahNumber, selectedReciter, deleteSurahAudio]);

  // Copy verse
  const copyVerse = useCallback((verse: QuranVerse) => {
    const text = `${verse.text}\n\n${verse.translation}\n\n— ${surahMeta?.name} ${surahNumber}:${verse.id}`;
    navigator.clipboard
      ?.writeText(text)
      .then(() => toast({ title: "Copied", description: "Verse copied to clipboard" }))
      .catch(() => toast({ title: "Couldn't copy", description: "Copying isn't available on this device." }));
  }, [surahMeta, surahNumber]);

  // Share verse - opens share menu
  const shareVerse = useCallback((verse: QuranVerse) => {
    const text = `${verse.text}\n\n${verse.translation}\n\n— ${surahMeta?.name} ${surahNumber}:${verse.id}`;
    setShareContent({
      text,
      title: `${surahMeta?.name} ${surahNumber}:${verse.id}`
    });
  }, [surahMeta, surahNumber]);

  // Track reading progress for goals
  const updateReadingProgress = useCallback((versesRead: number) => {
    const today = getLocalDateKey();
    const currentProgress = settings.dailyReadingProgress?.[today] ?? { verses: 0, pages: 0 };
    const pagesRead = versesRead / 15; // Approximate 15 verses per page
    
    onUpdateSettings({
      ...settings,
      dailyReadingProgress: {
        ...settings.dailyReadingProgress,
        [today]: {
          verses: currentProgress.verses + versesRead,
          pages: currentProgress.pages + pagesRead
        }
      }
    });
  }, [settings, onUpdateSettings]);

  const bookmarkedIds = useMemo(
    () => new Set(settings.bookmarkedVerses.filter((b) => b.surahId === surahNumber).map((b) => b.verseNumber)),
    [settings.bookmarkedVerses, surahNumber]
  );

  const toggleBookmark = useCallback(
    (verseNumber: number) => {
      const current = settingsRef.current;
      const exists = current.bookmarkedVerses.some((b) => b.surahId === surahNumber && b.verseNumber === verseNumber);
      onUpdateSettingsRef.current({
        ...current,
        bookmarkedVerses: exists
          ? current.bookmarkedVerses.filter((b) => !(b.surahId === surahNumber && b.verseNumber === verseNumber))
          : [...current.bookmarkedVerses, { surahId: surahNumber, verseNumber }],
      });
    },
    [surahNumber]
  );

  const isFavoriteSurah = (settings.favoriteSurahs || []).includes(surahNumber);
  const toggleFavoriteSurah = () => {
    const favoriteSurahs = settings.favoriteSurahs || [];
    onUpdateSettings({
      ...settings,
      favoriteSurahs: isFavoriteSurah
        ? favoriteSurahs.filter((id) => id !== surahNumber)
        : [...favoriteSurahs, surahNumber],
    });
  };

  const registerRef = useCallback((id: number, el: HTMLElement | null) => {
    verseRefs.current[id] = el;
  }, []);

  // Reading preferences (size / line spacing / layout) drive CSS variables used by .quran-text
  const readerSize = settings.readerSize ?? READER_SIZE_BY_FONT[settings.fontSize];
  const readerLeading = settings.readerLeading ?? 'normal';
  const readerMode = settings.readerMode ?? 'verses';
  const showTranslation = settings.showTranslation ?? true;
  const showTajweed = settings.showTajweed ?? true;
  const showArabic = settings.showArabic ?? true;
  const showTranslit = settings.showTransliteration;
  const followWords = settings.followWords ?? true;
  const timing = useMemo<ReciterTiming>(
    () => ({ ...DEFAULT_TIMING, ...(settings.reciterTiming?.[selectedReciter] ?? {}) }),
    [settings.reciterTiming, selectedReciter]
  );
  const setTiming = (patch: Partial<ReciterTiming>) =>
    onUpdateSettings({
      ...settings,
      reciterTiming: { ...settings.reciterTiming, [selectedReciter]: { ...settings.reciterTiming?.[selectedReciter], ...patch } },
    });
  const resetTiming = () => {
    const rest = { ...settings.reciterTiming };
    delete rest[selectedReciter];
    onUpdateSettings({ ...settings, reciterTiming: rest });
  };
  // Tajweed colours and transliteration are bundled with the app, so they work offline.
  const [extras, setExtras] = useState<{ surah: number; data: SurahExtras } | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadSurahExtras(surahNumber)
      .then((data) => !cancelled && setExtras({ surah: surahNumber, data }))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [surahNumber]);
  const surahExtras = extras?.surah === surahNumber ? extras.data : undefined;
  const renderArabic = (v: { id: number; text: string }) => {
    const spans = showTajweed ? surahExtras?.[v.id]?.tj : undefined;
    if (!spans?.length) return v.text;
    return spansToParts(v.text, spans).map((part, i) => (
      <span key={i} className={part.cls}>
        {part.text}
      </span>
    ));
  };
  const readerStyle = {
    '--reader-size': readerSize,
    '--reader-leading': READER_LEADING_VALUE[readerLeading],
  } as React.CSSProperties;
  const update = (patch: Partial<UserSettings>) => onUpdateSettings({ ...settings, ...patch });

  const toggleLayer = (key: LayerKey) => {
    const next = { arabic: showArabic, translit: showTranslit, translation: showTranslation };
    next[key] = !next[key];
    if (!next.arabic && !next.translit && !next.translation) {
      toast({ title: 'Keep one on', description: 'Show at least one of Arabic, transliteration or English.' });
      return;
    }
    update({ showArabic: next.arabic, showTransliteration: next.translit, showTranslation: next.translation });
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading surah...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-4">
        <AlertCircle className="w-12 h-12 text-destructive" />
        <p className="text-center text-muted-foreground">{error}</p>
        <Button onClick={() => navigate('/quran')} variant="outline">
          Back to Quran List
        </Button>
      </div>
    );
  }

  const isPlaying = audioState.isPlaying && audioState.currentSurah === surahNumber;
  const isAudioLoading = audioState.isLoading && audioState.currentSurah === surahNumber;
  const hasAudio = audioState.currentSurah === surahNumber && audioState.currentAyah !== null;

  return (
    <div className="min-h-screen bg-background pb-40">
      {/* Top bar */}
      <header className="glass-nav sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border/60 px-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 text-foreground"
          onClick={() => navigate('/quran')}
          aria-label="Back to Quran list"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Button>
        <h1 className="text-xl font-bold text-primary">{surahMeta?.name}</h1>
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            className={cn('h-11 w-11', isFavoriteSurah ? 'text-destructive' : 'text-foreground')}
            onClick={toggleFavoriteSurah}
            aria-label={isFavoriteSurah ? 'Remove surah from favorites' : 'Add surah to favorites'}
            aria-pressed={isFavoriteSurah}
          >
            <Heart className="h-5 w-5" fill={isFavoriteSurah ? 'currentColor' : 'none'} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 text-foreground"
            onClick={() => setShowSettings(!showSettings)}
            aria-label="Reading settings"
            aria-expanded={showSettings}
          >
            <Settings2 className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      </header>

      {/* Reading settings */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mx-4 mt-3 space-y-4 rounded-3xl border border-border/70 bg-card p-5 shadow-card">
              <div className="flex items-center gap-3">
                <Minus className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <Slider
                  value={[readerSize]}
                  min={1.2}
                  max={3}
                  step={0.1}
                  onValueChange={([v]) => update({ readerSize: v })}
                  aria-label="Arabic text size"
                />
                <Plus className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">Line spacing</span>
                <div className="flex gap-1.5">
                  {(['compact', 'normal', 'relaxed'] as ReaderLeading[]).map((l) => (
                    <Button
                      key={l}
                      size="sm"
                      variant={readerLeading === l ? 'default' : 'outline'}
                      className="h-9 capitalize"
                      aria-pressed={readerLeading === l}
                      onClick={() => update({ readerLeading: l })}
                    >
                      {l}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">Layout</span>
                <div className="flex gap-1.5">
                  {([['verses', 'Verse cards'], ['mushaf', 'Mushaf page']] as const).map(([m, label]) => (
                    <Button
                      key={m}
                      size="sm"
                      variant={readerMode === m ? 'default' : 'outline'}
                      className="h-9"
                      aria-pressed={readerMode === m}
                      onClick={() => update({ readerMode: m })}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <label htmlFor="follow-words" className="text-sm font-medium text-foreground">
                    Follow along word by word
                  </label>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Highlights the word being recited. Timing is estimated, so it can drift slightly on long stretches.
                  </p>
                </div>
                <Switch
                  id="follow-words"
                  checked={followWords}
                  onCheckedChange={(v) => update({ followWords: v })}
                />
              </div>

              {followWords && (
                <div className="rounded-2xl bg-muted/60 p-4">
                  <p className="text-sm font-medium text-foreground">
                    Highlight timing for {reciters.find((r) => r.id === selectedReciter)?.name ?? 'this reciter'}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Reciters pace and pause differently. If the highlight runs ahead of the voice, raise the start delay or
                    elongation. Each reciter keeps its own setting.
                  </p>
                  {(
                    [
                      { key: 'lead', label: 'Start delay', min: 0, max: 1.5, step: 0.05, fmt: (v: number) => `${v.toFixed(2)} s` },
                      { key: 'tail', label: 'End hold', min: 0, max: 1.5, step: 0.05, fmt: (v: number) => `${v.toFixed(2)} s` },
                      { key: 'madd', label: 'Elongation', min: 0.5, max: 2, step: 0.1, fmt: (v: number) => `${v.toFixed(1)}×` },
                    ] as const
                  ).map(({ key, label, min, max, step, fmt }) => (
                    <div key={key} className="mt-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-foreground">{label}</span>
                        <span className="tabular-nums text-muted-foreground">{fmt(timing[key])}</span>
                      </div>
                      <Slider
                        className="mt-2"
                        value={[timing[key]]}
                        min={min}
                        max={max}
                        step={step}
                        onValueChange={([v]) => setTiming({ [key]: v })}
                        aria-label={`${label} for this reciter`}
                      />
                    </div>
                  ))}
                  <Button size="sm" variant="outline" className="mt-3 h-9" onClick={resetTiming}>
                    Reset this reciter
                  </Button>
                </div>
              )}

              <div>
                <p className="text-sm font-medium text-foreground">Colour guide</p>
                <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                  {TAJWEED_LEGEND.map((l) => (
                    <li key={l.cls} className="flex items-center gap-1.5">
                      <span className={cn('text-base leading-none', l.cls)} aria-hidden="true">●</span>
                      {l.label}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-muted-foreground">
                  Turn colours on or off with the palette button under the surah header.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3 px-4 pt-4">
        <SurahHero
          meta={surahMeta ?? { id: surahNumber, name: '', arabicName: '', englishName: '', versesCount: verses.length, revelationType: 'Meccan' }}
          isPlaying={isPlaying}
          hasAudio={hasAudio}
          isLoading={isAudioLoading}
          onPlay={() => (hasAudio ? togglePlay() : playAyah(1))}
        />

        {/* Reciter and offline download */}
        <div className="flex items-center gap-2">
          <Select value={selectedReciter} onValueChange={setSelectedReciter}>
            <SelectTrigger className="h-11 flex-1" aria-label="Reciter">
              <SelectValue placeholder="Select reciter" />
            </SelectTrigger>
            <SelectContent>
              {reciters.map((reciter) => (
                <SelectItem key={reciter.id} value={reciter.id}>
                  <div className="flex flex-col">
                    <span>{reciter.name}</span>
                    <span className="font-amiri text-xs text-muted-foreground">{reciter.arabicName}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isDownloaded ? (
            <Button
              variant="outline"
              size="icon"
              className="h-11 w-11 border-primary text-primary"
              onClick={handleDeleteDownload}
              aria-label="Downloaded for offline. Tap to remove"
            >
              <Check className="h-5 w-5" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="icon"
              className="h-11 w-11"
              onClick={handleDownload}
              disabled={isDownloading}
              aria-label="Download for offline listening"
            >
              {isDownloading ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-5 w-5" aria-hidden="true" />
              )}
            </Button>
          )}
        </div>

        {downloadProgress?.status === 'downloading' && (
          <div>
            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
              <span>Downloading</span>
              <span>
                {downloadProgress.progress} / {downloadProgress.total}
              </span>
            </div>
            <Progress value={(downloadProgress.progress / downloadProgress.total) * 100} className="h-1" />
          </div>
        )}
      </div>

      {surahNumber !== 1 && surahNumber !== 9 && <OrnamentBismillah />}

      {/* What to show: sticky so it stays within reach while reading */}
      <div className="sticky top-14 z-30 border-y border-border/60 bg-background/90 px-4 py-2 backdrop-blur">
        <DisplayChips
          arabic={showArabic}
          translit={showTranslit}
          translation={showTranslation}
          colors={showTajweed}
          colorsOnly={readerMode === 'mushaf'}
          onToggleLayer={toggleLayer}
          onToggleColors={() => update({ showTajweed: !showTajweed })}
        />
      </div>

      {readerMode === 'mushaf' ? (
        <div className="p-4" style={readerStyle}>
          <div className="mushaf-page px-5 py-6">
            <p
              className="quran-text text-justify"
              dir="rtl"
              style={{ fontSize: `${readerSize}rem`, lineHeight: READER_LEADING_VALUE[readerLeading] }}
            >
              {verses.map((verse) => {
                const active = currentAyah === verse.id;
                return (
                  <span
                    key={verse.id}
                    data-verse-id={verse.id}
                    ref={(el) => { verseRefs.current[verse.id] = el; }}
                    onClick={() => (active && isPlaying ? togglePlay() : playAyah(verse.id))}
                    className={cn(
                      'cursor-pointer rounded-md px-0.5 transition-colors duration-300',
                      active ? 'bg-primary/15 text-primary' : 'text-foreground hover:bg-muted/60'
                    )}
                  >
                    {renderArabic(verse)}
                    <span className="verse-ornament">{verse.id}</span>{' '}
                  </span>
                );
              })}
            </p>
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">Tap any verse to play it</p>
        </div>
      ) : (
        <div className="grid gap-4 px-4 pt-4" style={readerStyle}>
          {verses.map((verse) => {
            const active = currentAyah === verse.id;
            return (
              <VerseCard
                key={verse.id}
                verse={verse}
                isActive={active}
                isPlaying={active && isPlaying}
                isLoading={active && isAudioLoading}
                currentTime={active ? audioState.currentTime : 0}
                duration={active ? audioState.duration : 0}
                showArabic={showArabic}
                showTranslit={showTranslit}
                showTranslation={showTranslation}
                colors={showTajweed}
                extras={surahExtras?.[verse.id]}
                follow={followWords}
                timing={timing}
                playbackSpeed={audioState.playbackSpeed}
                segments={wordSegments[verse.id]}
                readerSize={readerSize}
                readerLeading={READER_LEADING_VALUE[readerLeading]}
                bookmarked={bookmarkedIds.has(verse.id)}
                favoriteSurah={isFavoriteSurah}
                onToggleFavoriteSurah={toggleFavoriteSurah}
                onPlay={playAyah}
                onTogglePlay={togglePlay}
                onCopy={copyVerse}
                onShare={shareVerse}
                onBookmark={toggleBookmark}
                registerRef={registerRef}
              />
            );
          })}
        </div>
      )}

      <ShareMenu
        isOpen={!!shareContent}
        onClose={() => setShareContent(null)}
        content={shareContent || { text: '', title: '' }}
      />
    </div>
  );
}
