import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Settings2, Minus, Plus, Loader2, AlertCircle, Download, Check, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { loadSurahExtras, TAJWEED_LEGEND, type SurahExtras } from '@/services/quranDataService';
import { DEFAULT_TIMING, DEFAULT_HIGHLIGHT_LEAD_MS, HIGHLIGHT_LEAD_RANGE, type ReciterTiming } from '@/components/reader/readerText';
import { MushafVerse } from '@/components/reader/MushafVerse';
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
import { recordVerseRead } from '@/services/activity';
import { CollectionPicker } from '@/components/reader/CollectionPicker';
import { openShare } from '@/components/ShareSheet';
import { SurahHero } from '@/components/reader/SurahHero';
import { DisplayChips, LayerKey } from '@/components/reader/DisplayChips';
import { VerseCard } from '@/components/reader/VerseCard';
import { WordSheet, type StudyTarget } from '@/components/reader/WordSheet';
import type { RootPlace } from '@/services/wordStudy';
import { fetchSurahSegments, type VerseSegments } from '@/services/quranSegmentsService';

import { TranslationPicker } from '@/components/TranslationPicker';
import { getTranslation, loadTranslation, translationCredit, withoutMarks, type VerseTranslation } from '@/services/translations';

interface SurahReaderProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

/** How long a verse must stay on screen to count as read. */
const READ_DWELL_MS = 1200;
/** Set once the reader has opened a word, so the tip about it goes away. */
const WORD_TIP_KEY = 'word-tip-done';

export function SurahReader({ settings, onUpdateSettings }: SurahReaderProps) {
  const { surahId } = useParams();
  const navigate = useNavigate();
  const surahNumber = parseInt(surahId || '1');
  
  const [verses, setVerses] = useState<QuranVerse[]>([]);
  const [surahMeta, setSurahMeta] = useState<SurahMeta | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  // The reciter is one shared, saved choice (also set in Settings), so it is the same on every surah and after a restart.
  const selectedReciter = reciters.some((r) => r.id === settings.selectedReciter) ? settings.selectedReciter : reciters[0].id;
  const setSelectedReciter = useCallback(
    (id: string) => onUpdateSettingsRef.current({ ...settingsRef.current, selectedReciter: id }),
    []
  );
  // The chosen translation. What is on screen is always labelled with the translation it really came from.
  const wantedTranslation = getTranslation(settings.translationId).id;
  const [translated, setTranslated] = useState<{ surah: number; id: string; verses: VerseTranslation[] } | null>(null);
  useEffect(() => {
    let live = true;
    loadTranslation(wantedTranslation, surahNumber)
      .then((v) => live && setTranslated({ surah: surahNumber, id: wantedTranslation, verses: v }))
      .catch(() => live && toast({ title: 'The translation didn’t load', description: 'Close the surah and open it again.', variant: 'destructive' }));
    return () => { live = false; };
  }, [wantedTranslation, surahNumber]);
  const translation = translated?.surah === surahNumber ? translated : null;
  const translationInfo = getTranslation(translation?.id ?? wantedTranslation);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
        
        // Resume where the reader stopped in this surah (opening a surah used to reset the place to verse 1).
        // The streak and today's progress move only when a verse is actually read or heard (services/activity).
        const session = (currentSettings.readingSessions || []).find((x) => x.surahId === surahNumber);
        const resumeVerse =
          currentSettings.lastSurah === surahNumber && currentSettings.lastVerse
            ? currentSettings.lastVerse
            : session?.lastVerse ?? 1;

        onUpdateSettingsRef.current({
          ...currentSettings,
          lastSurah: surahNumber,
          lastVerse: Math.min(resumeVerse, mappedVerses.length || resumeVerse),
          recentlyReadSurahs: updatedRecent,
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

  // Opened from a bookmark (/quran/18?ayah=46): bring that verse into view once the surah has loaded
  const [searchParams] = useSearchParams();
  const jumpTo = Number(searchParams.get('ayah')) || 0;
  const jumped = useRef(false);
  useEffect(() => {
    if (!jumpTo || jumped.current || verses.length === 0) return;
    const el = verseRefs.current[jumpTo];
    if (!el) return;
    jumped.current = true;
    // Verses off screen are drawn lazily (content-visibility) and translations can arrive after the Arabic,
    // so the verses above keep changing height for a moment. Re-aim until the verse has held its place for
    // three checks in a row (about 4 s at most), and stop at once if the reader scrolls themselves.
    // No effect cleanup on purpose: a development double-run of this effect must not cancel it.
    let tries = 0;
    let steady = 0;
    let stopped = false;
    const stop = () => { stopped = true; };
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    events.forEach((e) => window.addEventListener(e, stop, { once: true, passive: true }));
    const finish = () => events.forEach((e) => window.removeEventListener(e, stop));
    // The verse's top goes just under the sticky header and display chips (a long verse such as
    // Ayat al-Kursi is taller than the screen, so centring it would hide its number).
    const topInset = () => (document.querySelector('[data-reader-chrome]')?.getBoundingClientRect().bottom ?? 0) + 8;
    const aim = () => {
      if (stopped) return finish();
      const off = el.getBoundingClientRect().top - topInset();
      if (Math.abs(off) > 12) {
        steady = 0;
        window.scrollTo({ top: window.scrollY + off, behavior: 'instant' as ScrollBehavior });
      } else steady += 1;
      if (steady < 3 && ++tries < 28) window.setTimeout(aim, 150);
      else finish();
    };
    requestAnimationFrame(aim);
  }, [jumpTo, verses.length]);

  // A verse counts as read once it has stayed at least 60% on screen for READ_DWELL_MS, so flicking through a
  // surah does not count every verse. Each verse counts once a day (services/activity).
  const highestVerseRead = useRef(0);
  const lastVerseRead = useRef(0);

  useEffect(() => {
    if (verses.length === 0) return;
    const timers = new Map<number, number>();
    const count = (verseId: number) => {
      timers.delete(verseId);
      highestVerseRead.current = Math.max(highestVerseRead.current, verseId);
      lastVerseRead.current = verseId;
      if (viewedVerseIds.current.has(verseId)) return;
      viewedVerseIds.current.add(verseId);
      const updated = recordVerseRead(settingsRef.current, surahNumber, verseId, new Date());
      if (updated !== settingsRef.current) {
        settingsRef.current = updated;
        onUpdateSettingsRef.current(updated);
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const verseId = parseInt(entry.target.getAttribute('data-verse-id') || '0');
          if (!verseId) continue;
          const visible = entry.isIntersecting && (entry.intersectionRatio >= 0.6 || entry.intersectionRect.height >= window.innerHeight * 0.5);
          if (visible && !timers.has(verseId)) timers.set(verseId, window.setTimeout(() => count(verseId), READ_DWELL_MS));
          if (!visible && timers.has(verseId)) {
            window.clearTimeout(timers.get(verseId));
            timers.delete(verseId);
          }
        }
      },
      { threshold: [0, 0.3, 0.6, 1] }
    );
    Object.values(verseRefs.current).forEach((el) => el && observer.observe(el));
    return () => {
      observer.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [verses, surahNumber]);

  // Hearing a verse in this surah also moves the reader's place to it
  useEffect(() => {
    if (audioState.currentSurah === surahNumber && audioState.currentAyah && audioState.isPlaying) {
      lastVerseRead.current = audioState.currentAyah;
      highestVerseRead.current = Math.max(highestVerseRead.current, audioState.currentAyah);
    }
  }, [audioState.currentSurah, audioState.currentAyah, audioState.isPlaying, surahNumber]);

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
          ...(currentSettings.lastSurah === surahNumber ? { lastVerse: lastVerseRead.current || highestVerseRead.current } : {}),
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
    
    const ok = await downloadSurah(surahNumber, selectedReciter, ayahUrls);
    setIsDownloading(false);

    toast(
      ok
        ? { title: 'Download complete', description: `${surahMeta.name} is ready to play offline.` }
        : {
            title: 'Download incomplete',
            description: `Some ayahs of ${surahMeta.name} could not be saved. Check your connection and tap download again.`,
            variant: 'destructive',
          }
    );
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
    const meaning = withoutMarks(translation?.verses[verse.id - 1]?.text ?? '');
    const text = [verse.text, meaning, `— ${surahMeta?.name} ${surahNumber}:${verse.id}${meaning ? `\n${translationCredit(translationInfo)}` : ''}`].filter(Boolean).join('\n\n');
    navigator.clipboard
      ?.writeText(text)
      .then(() => toast({ title: "Copied", description: "Verse copied to clipboard" }))
      .catch(() => toast({ title: "Couldn't copy", description: "Copying isn't available on this device." }));
  }, [surahMeta, surahNumber, translation, translationInfo]);

  // Share a verse: image or text, from the app-wide share sheet
  const shareVerse = useCallback((verse: QuranVerse) => {
    const reference = `${surahMeta?.name ?? 'Surah'} ${surahNumber}:${verse.id}`;
    const meaning = withoutMarks(translation?.verses[verse.id - 1]?.text ?? '');
    const source = meaning ? translationCredit(translationInfo) : undefined;
    openShare({
      kind: 'Quran',
      arabic: verse.text,
      translation: meaning,
      reference,
      note: source,
      text: [verse.text, meaning, `— ${reference}${source ? `\n${source}` : ''}`].filter(Boolean).join('\n\n'),
    });
  }, [surahMeta, surahNumber, translation, translationInfo]);


  const bookmarkedIds = useMemo(
    () => new Set(settings.bookmarkedVerses.filter((b) => b.surahId === surahNumber).map((b) => b.verseNumber)),
    [settings.bookmarkedVerses, surahNumber]
  );

  // Bookmarking saves at once, into the collection the verse was last in (if its bookmark was removed) or else
  // the collection the reader used last; then a sheet offers to change it. Removing remembers the collection.
  const [pickerVerse, setPickerVerse] = useState<number | null>(null);
  const toggleBookmark = useCallback(
    (verseNumber: number) => {
      const current = settingsRef.current;
      const key = `${surahNumber}:${verseNumber}`;
      const known = new Set((current.bookmarkCollections ?? []).map((c) => c.id));
      const existing = current.bookmarkedVerses.find((b) => b.surahId === surahNumber && b.verseNumber === verseNumber);
      const memory = { ...(current.removedBookmarkCollections ?? {}) };
      if (existing) {
        if (existing.collection && known.has(existing.collection)) memory[key] = existing.collection;
        onUpdateSettingsRef.current({
          ...current,
          bookmarkedVerses: current.bookmarkedVerses.filter((b) => b !== existing),
          removedBookmarkCollections: memory,
        });
        return;
      }
      const remembered = memory[key];
      delete memory[key];
      const target = [remembered, current.lastBookmarkCollection].find((c) => c && known.has(c));
      onUpdateSettingsRef.current({
        ...current,
        bookmarkedVerses: [...current.bookmarkedVerses, { surahId: surahNumber, verseNumber, ...(target ? { collection: target } : {}) }],
        removedBookmarkCollections: memory,
      });
      setPickerVerse(verseNumber);
    },
    [surahNumber]
  );
  const pickerCurrent =
    pickerVerse == null
      ? ''
      : settings.bookmarkedVerses.find((b) => b.surahId === surahNumber && b.verseNumber === pickerVerse)?.collection ?? '';
  const chooseCollection = (collectionId: string, extra?: { id: string; name: string }) => {
    if (pickerVerse == null) return;
    const current = settingsRef.current;
    onUpdateSettingsRef.current({
      ...current,
      ...(extra ? { bookmarkCollections: [...(current.bookmarkCollections ?? []), extra] } : {}),
      lastBookmarkCollection: collectionId || undefined,
      bookmarkedVerses: current.bookmarkedVerses.map((b) =>
        b.surahId === surahNumber && b.verseNumber === pickerVerse
          ? { surahId: b.surahId, verseNumber: b.verseNumber, ...(collectionId ? { collection: collectionId } : {}) }
          : b
      ),
    });
  };
  const createCollection = (name: string) => {
    const id = `c${Date.now().toString(36)}`;
    chooseCollection(id, { id, name });
  };

  // Word by word: tapping a word opens its meaning, grammar, pronunciation and sound
  const [study, setStudy] = useState<StudyTarget | null>(null);
  const [wordTip, setWordTip] = useState(() => !localStorage.getItem(WORD_TIP_KEY));
  const openWord = useCallback((ayah: number, word: number) => {
    setStudy({ ayah, word });
    setWordTip(false);
    try { localStorage.setItem(WORD_TIP_KEY, '1'); } catch { /* private mode */ }
  }, []);
  // Keep the word being studied in the part of the page the sheet leaves uncovered
  useEffect(() => {
    if (!study) return;
    const frame = requestAnimationFrame(() => {
      const el = verseRefs.current[study.ayah]?.querySelector('.word-studied') ?? verseRefs.current[study.ayah];
      if (!el) return;
      const chrome = document.querySelector('[data-reader-chrome]')?.getBoundingClientRect().bottom ?? 0;
      const { top, bottom } = el.getBoundingClientRect();
      const free = window.innerHeight * 0.3;
      if (top < chrome + 8 || bottom > Math.max(free, chrome + 80)) window.scrollTo({ top: window.scrollY + top - chrome - 16, behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(frame);
  }, [study]);
  const openPlace = (place: RootPlace) => {
    if (place.surah === surahNumber) return openWord(place.ayah, place.word - 1);
    setStudy(null);
    navigate(`/quran/${place.surah}?ayah=${place.ayah}`);
  };

  // The heart on a verse favourites that ayah alone; the heart in the header favourites the surah.
  const favoriteVerseIds = useMemo(
    () => new Set((settings.favoriteVerses ?? []).filter((f) => f.surahId === surahNumber).map((f) => f.verseNumber)),
    [settings.favoriteVerses, surahNumber]
  );
  const toggleFavoriteVerse = useCallback(
    (verseNumber: number) => {
      const current = settingsRef.current;
      const list = current.favoriteVerses ?? [];
      const exists = list.some((f) => f.surahId === surahNumber && f.verseNumber === verseNumber);
      onUpdateSettingsRef.current({
        ...current,
        favoriteVerses: exists
          ? list.filter((f) => !(f.surahId === surahNumber && f.verseNumber === verseNumber))
          : [...list, { surahId: surahNumber, verseNumber }],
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
  const highlightLeadMs = settings.highlightLeadMs ?? DEFAULT_HIGHLIGHT_LEAD_MS;
  const readerStyle = {
    '--reader-size': readerSize,
    '--reader-leading': READER_LEADING_VALUE[readerLeading],
  } as React.CSSProperties;
  const update = (patch: Partial<UserSettings>) => onUpdateSettings({ ...settings, ...patch });

  const toggleLayer = (key: LayerKey) => {
    const next = { arabic: showArabic, translit: showTranslit, translation: showTranslation };
    next[key] = !next[key];
    if (!next.arabic && !next.translit && !next.translation) {
      toast({ title: 'Keep one on', description: 'Show at least one of Arabic, transliteration or the translation.' });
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
    <div className="min-h-screen bg-background pb-56">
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
                    Highlights the word being recited, with the transliteration moving in step. Uses exact word timings for most reciters; where none exist it falls back to an estimate.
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
                  <div className="flex items-center justify-between">
                    <label htmlFor="highlight-lead" className="text-sm font-medium text-foreground">
                      Highlight timing
                    </label>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {highlightLeadMs === 0
                        ? 'In step with the audio clock'
                        : `${Math.abs(highlightLeadMs)} ms ${highlightLeadMs > 0 ? 'earlier' : 'later'}`}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    If the highlight trails the voice, move it earlier. Bluetooth earphones delay the sound, usually by
                    150 to 250 ms.
                  </p>
                  <Slider
                    id="highlight-lead"
                    className="mt-3"
                    value={[highlightLeadMs]}
                    min={HIGHLIGHT_LEAD_RANGE.min}
                    max={HIGHLIGHT_LEAD_RANGE.max}
                    step={HIGHLIGHT_LEAD_RANGE.step}
                    onValueChange={([v]) => update({ highlightLeadMs: v })}
                    aria-label="Highlight timing, milliseconds earlier than the audio clock"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                    <span>Later</span>
                    <button
                      type="button"
                      className="underline underline-offset-2"
                      onClick={() => update({ highlightLeadMs: DEFAULT_HIGHLIGHT_LEAD_MS })}
                    >
                      Reset
                    </button>
                    <span>Earlier</span>
                  </div>
                </div>
              )}

              {followWords && (
                <div className="rounded-2xl bg-muted/60 p-4">
                  <p className="text-sm font-medium text-foreground">
                    Estimated highlight timing for {reciters.find((r) => r.id === selectedReciter)?.name ?? 'this reciter'}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Only used where exact word timings are not available (for example Sudais). If the highlight runs ahead of
                    the voice, raise the start delay or elongation. Each reciter keeps its own setting.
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

        {readerMode === 'verses' && <TranslationPicker value={wantedTranslation} onChange={(id) => update({ translationId: id, showTranslation: true })} />}
        {readerMode === 'verses' && showTranslation && translation && (
          <p className="px-1 text-xs leading-relaxed text-muted-foreground">{translationCredit(translationInfo)}</p>
        )}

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


      {/* What to show: sticky so it stays within reach while reading */}
      <div data-reader-chrome className="sticky top-14 z-30 border-y border-border/60 bg-background/90 px-4 py-2 backdrop-blur">
        <DisplayChips
          arabic={showArabic}
          translit={showTranslit}
          translation={showTranslation}
          translationLabel={translationInfo.language}
          colors={showTajweed}
          colorsOnly={readerMode === 'mushaf'}
          onToggleLayer={toggleLayer}
          onToggleColors={() => update({ showTajweed: !showTajweed })}
        />
      </div>
      {wordTip && (showArabic || readerMode === 'mushaf') && (
        <p className="px-5 pt-3 text-[0.85rem] text-muted-foreground">Tap any Arabic word for its meaning and sound.</p>
      )}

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
                  <MushafVerse
                    key={verse.id}
                    verse={verse}
                    isActive={active}
                    isPlaying={active && isPlaying}
                    colors={showTajweed}
                    extras={surahExtras?.[verse.id]}
                    follow={followWords}
                    segments={wordSegments[verse.id]}
                    duration={active ? audioState.duration : 0}
                    timing={timing}
                    playbackSpeed={audioState.playbackSpeed}
                    highlightLeadMs={highlightLeadMs}
                    onPlay={playAyah}
                    onTogglePlay={togglePlay}
                    registerRef={registerRef}
                    onWord={openWord}
                    studied={study?.ayah === verse.id ? study.word : undefined}
                  />
                );
              })}
            </p>
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">Tap an ayah number to play that ayah</p>
        </div>
      ) : (
        <div className="grid gap-0 px-3 pt-2" style={readerStyle}>
          {verses.map((verse) => {
            const active = currentAyah === verse.id;
            return (
              <VerseCard
                key={verse.id}
                verse={verse}
                isActive={active}
                isPlaying={active && isPlaying}
                isLoading={active && isAudioLoading}
                duration={active ? audioState.duration : 0}
                highlightLeadMs={highlightLeadMs}
                showArabic={showArabic}
                showTranslit={showTranslit}
                showTranslation={showTranslation}
                translation={translation?.verses[verse.id - 1]}
                translationLang={translationInfo.lang}
                colors={showTajweed}
                extras={surahExtras?.[verse.id]}
                follow={followWords}
                timing={timing}
                playbackSpeed={audioState.playbackSpeed}
                segments={wordSegments[verse.id]}
                readerSize={readerSize}
                readerLeading={READER_LEADING_VALUE[readerLeading]}
                bookmarked={bookmarkedIds.has(verse.id)}
                favorite={favoriteVerseIds.has(verse.id)}
                onToggleFavorite={toggleFavoriteVerse}
                onPlay={playAyah}
                onTogglePlay={togglePlay}
                onCopy={copyVerse}
                onShare={shareVerse}
                onBookmark={toggleBookmark}
                registerRef={registerRef}
                onWord={openWord}
                studied={study?.ayah === verse.id ? study.word : undefined}
              />
            );
          })}
          {showTranslation && translation && (
            <p className="px-2 pb-2 pt-5 text-center text-xs leading-relaxed text-muted-foreground">{translationCredit(translationInfo)}</p>
          )}
        </div>
      )}

      <CollectionPicker
        open={pickerVerse != null}
        onClose={() => setPickerVerse(null)}
        verseLabel={`${surahMeta?.name ?? 'Surah'} · Ayah ${pickerVerse ?? ''}`}
        collections={settings.bookmarkCollections ?? []}
        current={pickerCurrent}
        onChoose={(id) => chooseCollection(id)}
        onCreate={createCollection}
      />

      <WordSheet
        surah={surahNumber}
        surahName={surahMeta?.name ?? 'Surah'}
        verses={verses}
        extras={surahExtras}
        target={study}
        onChange={setStudy}
        onBeforeSound={() => { if (audioState.isPlaying) togglePlay(); }}
        onPlayAyah={playAyah}
        onOpenPlace={openPlace}
      />


    </div>
  );
}
