import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Bookmark, 
  BookmarkCheck, 
  Settings2, 
  Minus, 
  Plus,
  Play,
  Pause,
  Loader2,
  AlertCircle,
  Download,
  Check,
  Share2,
  Copy
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { TajweedText } from '@/components/TajweedText';
import { fetchTajweed, TAJWEED_LEGEND } from '@/services/tajweedService';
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
          translation: v.translation,
          transliteration: v.transliteration
        }));
        
        setVerses(mappedVerses);
        
        // Update last read and add to recently read surahs - use ref to get latest settings
        const currentSettings = settingsRef.current;
        const today = new Date().toISOString().split('T')[0];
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
          const yesterdayStr = yesterday.toISOString().split('T')[0];
          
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
        const today = new Date().toISOString().split('T')[0];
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
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Verse copied to clipboard"
    });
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
    const today = new Date().toISOString().split('T')[0];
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

  const isVerseBookmarked = (verseNumber: number) => {
    return settings.bookmarkedVerses.some(
      (b) => b.surahId === surahNumber && b.verseNumber === verseNumber
    );
  };

  const toggleBookmark = (verseNumber: number) => {
    const isBookmarked = isVerseBookmarked(verseNumber);
    if (isBookmarked) {
      onUpdateSettings({
        ...settings,
        bookmarkedVerses: settings.bookmarkedVerses.filter(
          (b) => !(b.surahId === surahNumber && b.verseNumber === verseNumber)
        ),
      });
    } else {
      onUpdateSettings({
        ...settings,
        bookmarkedVerses: [...settings.bookmarkedVerses, { surahId: surahNumber, verseNumber }],
      });
    }
  };

  // Reading preferences (size / line spacing / layout) drive CSS variables used by .quran-text
  const readerSize = settings.readerSize ?? READER_SIZE_BY_FONT[settings.fontSize];
  const readerLeading = settings.readerLeading ?? 'normal';
  const readerMode = settings.readerMode ?? 'verses';
  const showTranslation = settings.showTranslation ?? true;
  const showTajweed = settings.showTajweed ?? false;
  const [tajweed, setTajweed] = useState<Record<number, string> | null>(null);
  const [tajweedFailed, setTajweedFailed] = useState(false);
  useEffect(() => {
    if (!showTajweed) return;
    let cancelled = false;
    setTajweedFailed(false);
    fetchTajweed(surahNumber)
      .then((m) => !cancelled && setTajweed(m))
      .catch(() => !cancelled && setTajweedFailed(true));
    return () => {
      cancelled = true;
    };
  }, [showTajweed, surahNumber]);
  const renderArabic = (v: { id: number; text: string }) =>
    showTajweed && tajweed?.[v.id] ? <TajweedText markup={tajweed[v.id]} /> : v.text;
  const readerStyle = {
    '--reader-size': readerSize,
    '--reader-leading': READER_LEADING_VALUE[readerLeading],
  } as React.CSSProperties;
  const update = (patch: Partial<UserSettings>) => onUpdateSettings({ ...settings, ...patch });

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

  return (
    <div className="min-h-screen bg-background pb-40">
      {/* Header */}
      <div className="sticky top-0 z-40 glass-nav border-b border-border/60">
        <div className="flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/quran')}
            className="text-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="text-center">
            <h1 className="font-amiri text-xl text-primary">{surahMeta?.arabicName}</h1>
            <p className="text-sm text-muted-foreground">{surahMeta?.englishName}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSettings(!showSettings)}
            className="text-foreground"
          >
            <Settings2 className="w-5 h-5" />
          </Button>
        </div>

        {/* Reciter & Download Bar - Always Visible */}
        <div className="px-4 pb-3 flex items-center gap-2">
          <Select value={selectedReciter} onValueChange={setSelectedReciter}>
            <SelectTrigger className="flex-1 h-10">
              <SelectValue placeholder="Select Reciter" />
            </SelectTrigger>
            <SelectContent>
              {reciters.map((reciter) => (
                <SelectItem key={reciter.id} value={reciter.id}>
                  <div className="flex flex-col">
                    <span>{reciter.name}</span>
                    <span className="text-xs text-muted-foreground font-amiri">{reciter.arabicName}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {/* Download Button */}
          {isDownloaded ? (
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10 text-green-600 border-green-600"
              onClick={handleDeleteDownload}
              title="Downloaded - Click to remove"
            >
              <Check className="w-5 h-5" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10"
              onClick={handleDownload}
              disabled={isDownloading}
              title="Download for offline"
            >
              {isDownloading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Download className="w-5 h-5" />
              )}
            </Button>
          )}
        </div>

        {/* Download Progress */}
        {downloadProgress?.status === 'downloading' && (
          <div className="px-4 pb-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Downloading...</span>
              <span>{downloadProgress.progress} / {downloadProgress.total}</span>
            </div>
            <Progress value={(downloadProgress.progress / downloadProgress.total) * 100} className="h-1" />
          </div>
        )}

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-4 pb-4 border-t border-border space-y-4 overflow-hidden"
            >
              {/* Text size */}
              <div className="pt-4 flex items-center gap-3">
                <Minus className="w-4 h-4 text-muted-foreground shrink-0" />
                <Slider
                  value={[readerSize]}
                  min={1.2}
                  max={3}
                  step={0.1}
                  onValueChange={([v]) => update({ readerSize: v })}
                  aria-label="Arabic text size"
                />
                <Plus className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>

              {/* Line spacing */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">Line spacing</span>
                <div className="flex gap-1.5">
                  {(['compact', 'normal', 'relaxed'] as ReaderLeading[]).map((l) => (
                    <Button
                      key={l}
                      size="sm"
                      variant={readerLeading === l ? 'default' : 'outline'}
                      className={cn('h-8 capitalize', readerLeading === l && 'gradient-primary text-primary-foreground')}
                      onClick={() => update({ readerLeading: l })}
                    >
                      {l}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Layout */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">Layout</span>
                <div className="flex gap-1.5">
                  {([['verses', 'Verse cards'], ['mushaf', 'Mushaf page']] as const).map(([m, label]) => (
                    <Button
                      key={m}
                      size="sm"
                      variant={readerMode === m ? 'default' : 'outline'}
                      className={cn('h-8', readerMode === m && 'gradient-primary text-primary-foreground')}
                      onClick={() => update({ readerMode: m })}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Tajweed colours */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tajweed colours</span>
                <Switch checked={showTajweed} onCheckedChange={(v) => update({ showTajweed: v })} />
              </div>
              {showTajweed && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                  {tajweedFailed && <span className="text-destructive">Couldn't load tajweed (needs internet once).</span>}
                  {TAJWEED_LEGEND.map((l) => (
                    <span key={l.cls} className="flex items-center gap-1">
                      <span className={cn('font-quran text-base', l.cls)}>●</span>
                      {l.label}
                    </span>
                  ))}
                </div>
              )}

              {/* Translation */}
              <div className="flex items-center justify-between pb-1">
                <span className="text-sm text-muted-foreground">Show translation</span>
                <Switch checked={showTranslation} onCheckedChange={(v) => update({ showTranslation: v })} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bismillah */}
      {surahNumber !== 1 && surahNumber !== 9 && (
        <div className="py-8 text-center border-b border-border">
          <p className="font-quran text-3xl text-primary">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
          <p className="text-sm text-muted-foreground mt-2">In the name of Allah, the Most Gracious, the Most Merciful</p>
        </div>
      )}

      {/* Play All Button */}
      <div className="p-4">
        <Button
          onClick={() => playAyah(1)}
          className="w-full h-12 bg-primary hover:bg-primary/90"
        >
          <Play className="w-5 h-5 mr-2" />
          Play from beginning
        </Button>
      </div>

      {/* Verses */}
      {readerMode === 'mushaf' ? (
        <div className="p-4" style={readerStyle}>
          <div className="mushaf-page px-5 py-6">
            <p className="quran-text text-justify" dir="rtl">
              {verses.map((verse) => {
                const active = currentAyah === verse.id;
                return (
                  <span
                    key={verse.id}
                    data-verse-id={verse.id}
                    ref={(el) => { verseRefs.current[verse.id] = el; }}
                    onClick={() => (active && isPlaying ? togglePlay() : playAyah(verse.id))}
                    className={cn(
                      'cursor-pointer rounded-md transition-colors duration-300 px-0.5',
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
          <p className="text-center text-xs text-muted-foreground mt-3">Tap any verse to play it</p>
        </div>
      ) : (
      <div className="p-4 space-y-6" style={readerStyle}>
        {verses.map((verse, index) => {
          const isCurrentlyPlaying = currentAyah === verse.id && isPlaying;
          const isHighlighted = currentAyah === verse.id;

          return (
            <motion.div
              key={verse.id}
              data-verse-id={verse.id}
              ref={(el) => { verseRefs.current[verse.id] = el; }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.02, 0.3) }}
              className={cn(
                'rounded-card border overflow-hidden transition-all duration-500',
                isHighlighted
                  ? 'border-primary/50 ring-2 ring-primary/30 shadow-elevated'
                  : 'border-border/70 shadow-card'
              )}
            >
              {/* Arabic Section - Full Width Top */}
              <div className={cn(
                'p-5 transition-colors duration-300',
                isHighlighted ? 'bg-primary/15' : 'bg-card'
              )}>
                <p
                  className={cn(
                    'quran-text transition-colors duration-300',
                    isHighlighted ? 'text-primary' : 'text-foreground'
                  )}
                  dir="rtl"
                >
                  {renderArabic(verse)}
                  <span className={cn(
                    'inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-sans font-bold mx-2 align-middle',
                    isHighlighted 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-primary/20 text-primary'
                  )}>
                    {verse.id}
                  </span>
                </p>
              </div>

              {/* Divider */}
              <div className="h-px bg-border" />

              {/* Transliteration & Translation Section */}
              <div className={cn(
                'p-5 space-y-4',
                isHighlighted ? 'bg-primary/5' : 'bg-muted/30'
              )}>
                {/* Transliteration */}
                {settings.showTransliteration && verse.transliteration && (
                  <div className="pb-3 border-b border-border/50">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                      Transliteration
                    </p>
                    <p className="text-primary/90 italic leading-relaxed text-sm">
                      {verse.transliteration}
                    </p>
                  </div>
                )}

                {/* Translation */}
                {showTranslation && (<div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    Translation
                  </p>
                  <p className="text-foreground/80 leading-relaxed">
                    {verse.translation}
                  </p>
                </div>)}
              </div>

              {/* Action Bar */}
              <div className={cn(
                'flex items-center justify-between px-4 py-3 border-t',
                isHighlighted ? 'bg-primary/10 border-primary/20' : 'bg-muted/50 border-border'
              )}>
                {/* Left - Play Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'gap-2 h-9 px-3',
                    isCurrentlyPlaying && 'text-primary'
                  )}
                  onClick={() => {
                    if (isCurrentlyPlaying) {
                      togglePlay();
                    } else {
                      playAyah(verse.id);
                    }
                  }}
                >
                  {isAudioLoading && currentAyah === verse.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isCurrentlyPlaying ? (
                    <Pause className="w-4 h-4" fill="currentColor" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  <span className="text-xs">
                    {isCurrentlyPlaying ? 'Pause' : 'Play'}
                  </span>
                </Button>

                {/* Right - Actions */}
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => copyVerse(verse)}
                    title="Copy verse"
                  >
                    <Copy className="w-4 h-4 text-muted-foreground" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => shareVerse(verse)}
                    title="Share verse"
                  >
                    <Share2 className="w-4 h-4 text-muted-foreground" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => toggleBookmark(verse.id)}
                    title={isVerseBookmarked(verse.id) ? 'Remove bookmark' : 'Add bookmark'}
                  >
                    {isVerseBookmarked(verse.id) ? (
                      <BookmarkCheck className="w-5 h-5 text-secondary" fill="currentColor" />
                    ) : (
                      <Bookmark className="w-5 h-5 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      )}

      {/* Share Menu */}
      <ShareMenu
        isOpen={!!shareContent}
        onClose={() => setShareContent(null)}
        content={shareContent || { text: '', title: '' }}
      />
    </div>
  );
}
