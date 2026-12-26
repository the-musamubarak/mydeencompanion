import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { getAudioUrl, getSurahMeta, fetchSurah } from '@/services/quranService';
import { findOfflineAudioUrl } from '@/hooks/useOfflineAudio';
import { playbackClock } from '@/hooks/playbackClock';

// 'none' = play all ayahs then stop, 'one' = repeat current ayah, 'surah' = repeat entire surah, 'continuous' = go to next surah
export type RepeatMode = 'none' | 'one' | 'surah' | 'continuous';

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

interface AudioState {
  isPlaying: boolean;
  isLoading: boolean;
  currentAyah: number | null;
  currentSurah: number | null;
  surahName: string;
  totalAyahs: number;
  duration: number;
  repeatMode: RepeatMode;
  playbackSpeed: number;
  /** Message to show when the current ayah could not be played; null when all is well. */
  error: string | null;
}

interface GlobalAudioContextType {
  state: AudioState;
  playAyah: (surahNumber: number, ayahNumber: number, surahName: string, totalAyahs: number, reciterId: string) => Promise<void>;
  togglePlay: () => void;
  stopAudio: () => void;
  playNext: () => void;
  playPrevious: () => void;
  playNextSurah: (surahNumber?: number) => void;
  playPreviousSurah: (surahNumber?: number) => void;
  seekTo: (time: number) => void;
  setRepeatMode: (mode: RepeatMode) => void;
  cycleRepeatMode: () => void;
  cycleSpeed: () => void;
  setReciter: (reciterId: string) => void;
  /** Try the current ayah again after an error. */
  retry: () => void;
  currentReciter: string;
}

const GlobalAudioContext = createContext<GlobalAudioContextType | null>(null);

interface GlobalAudioProviderProps {
  children: React.ReactNode;
  repeatModeSetting?: RepeatMode;
}

export function GlobalAudioProvider({ children, repeatModeSetting }: GlobalAudioProviderProps) {
  const [state, setState] = useState<AudioState>({
    isPlaying: false,
    isLoading: false,
    currentAyah: null,
    currentSurah: null,
    surahName: '',
    totalAyahs: 0,
    duration: 0,
    repeatMode: repeatModeSetting || 'continuous', // Default to continuous - plays next surah
    playbackSpeed: 1,
    error: null,
  });

  // Sync repeat mode from settings - always update when setting changes
  useEffect(() => {
    if (repeatModeSetting) {
      setState(prev => ({ ...prev, repeatMode: repeatModeSetting }));
    }
  }, [repeatModeSetting]);

  const [currentReciter, setCurrentReciter] = useState('alafasy');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Handle of the animation-frame loop that publishes the playback position (see playAyahInternal).
  const clockRef = useRef(0);
  
  // Use refs for values needed in callbacks to avoid stale closures
  const stateRef = useRef(state);
  const reciterRef = useRef(currentReciter);
  
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  
  useEffect(() => {
    reciterRef.current = currentReciter;
  }, [currentReciter]);

  // The next ayah, loaded in advance while the current one plays, so the reciter flows on without a gap.
  const preloadRef = useRef<{ key: string; audio: HTMLAudioElement; objectUrl: string | null } | null>(null);
  // Object URL of the downloaded file now playing, released when the next ayah starts.
  const objectUrlRef = useRef<string | null>(null);
  // Increases on every play request, so a slow lookup for an earlier tap never starts over a newer one.
  const requestRef = useRef(0);

  /** Downloaded file if there is one, otherwise the stream. */
  const resolveSource = useCallback(async (surahNumber: number, ayahNumber: number, reciterId: string) => {
    const objectUrl = await findOfflineAudioUrl(surahNumber, ayahNumber, reciterId);
    return { url: objectUrl ?? getAudioUrl(surahNumber, ayahNumber, reciterId), objectUrl };
  }, []);

  const preloadNext = useCallback(async (surahNumber: number, ayahNumber: number, totalAyahs: number, reciterId: string) => {
    if (ayahNumber >= totalAyahs) return;
    const key = `${reciterId}:${surahNumber}:${ayahNumber + 1}`;
    if (preloadRef.current?.key === key) return;
    if (preloadRef.current?.objectUrl) URL.revokeObjectURL(preloadRef.current.objectUrl);
    preloadRef.current = null;
    const { url, objectUrl } = await resolveSource(surahNumber, ayahNumber + 1, reciterId);
    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = url;
    audio.load();
    preloadRef.current = { key, audio, objectUrl };
  }, [resolveSource]);

  const playAyahInternal = useCallback(async (
    surahNumber: number,
    ayahNumber: number,
    surahName: string,
    totalAyahs: number,
    reciterId: string
  ) => {
    const request = ++requestRef.current;

    // Clean up previous audio
    cancelAnimationFrame(clockRef.current);
    clockRef.current = 0;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.onplaying = null;
      audioRef.current.onseeked = null;
      audioRef.current.onloadedmetadata = null;
      audioRef.current.onerror = null;
    }
    setState(prev => ({
      ...prev,
      currentAyah: ayahNumber,
      currentSurah: surahNumber,
      surahName,
      totalAyahs,
      isLoading: true,
      duration: 0,
      error: null,
    }));

    // Use the preloaded element when it is this ayah; otherwise find the downloaded file or stream.
    const key = `${reciterId}:${surahNumber}:${ayahNumber}`;
    let audio: HTMLAudioElement;
    let objectUrl: string | null;
    if (preloadRef.current?.key === key) {
      ({ audio, objectUrl } = preloadRef.current);
      preloadRef.current = null;
    } else {
      const source = await resolveSource(surahNumber, ayahNumber, reciterId);
      if (request !== requestRef.current) {
        if (source.objectUrl) URL.revokeObjectURL(source.objectUrl);
        return; // a newer tap took over while we looked
      }
      audio = new Audio(source.url);
      objectUrl = source.objectUrl;
    }
    if (objectUrlRef.current && objectUrlRef.current !== objectUrl) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = objectUrl;
    audio.playbackRate = stateRef.current.playbackSpeed;
    
    // Browsers fire `timeupdate` only about 4 times a second, which is too coarse for word-by-word highlighting
    // (a word lasts 0.3 to 0.6 s). While playing, publish the position on every animation frame instead. It goes to
    // the playback clock, not React state, so only the verse being recited re-renders.
    playbackClock.set(0);
    const publish = () => {
      if (audioRef.current === audio) playbackClock.set(audio.currentTime);
    };
    const tick = () => {
      clockRef.current = 0;
      if (audio.paused || audio.ended) return;
      publish();
      clockRef.current = requestAnimationFrame(tick);
    };
    audio.onplaying = () => {
      publish();
      if (!clockRef.current) clockRef.current = requestAnimationFrame(tick);
    };
    audio.onseeked = publish;
    // Backup for environments where animation frames are throttled (hidden tab, some webviews)
    audio.ontimeupdate = () => {
      if (!clockRef.current) publish();
    };
    
    audio.onloadedmetadata = () => {
      setState(prev => ({ ...prev, duration: audio.duration, isLoading: false }));
    };
    if (audio.readyState >= 1 && Number.isFinite(audio.duration)) {
      setState(prev => ({ ...prev, duration: audio.duration }));
    }
    
    audio.onended = () => {
      const currentState = stateRef.current;
      const reciter = reciterRef.current;
      
      if (currentState.repeatMode === 'one' && audioRef.current) {
        // Repeat current ayah
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      } else if (
        currentState.currentAyah &&
        currentState.currentAyah < currentState.totalAyahs
      ) {
        // Continue to next ayah within the surah
        playAyahInternal(
          currentState.currentSurah!,
          currentState.currentAyah + 1,
          currentState.surahName,
          currentState.totalAyahs,
          reciter
        );
      } else if (currentState.repeatMode === 'surah' && currentState.totalAyahs > 0) {
        // Repeat entire surah from beginning
        playAyahInternal(
          currentState.currentSurah!,
          1,
          currentState.surahName,
          currentState.totalAyahs,
          reciter
        );
      } else if (currentState.repeatMode === 'continuous' && currentState.currentSurah && currentState.currentSurah < 114) {
        // Go to next surah and auto-play
        const nextSurahNum = currentState.currentSurah + 1;
        const nextMeta = getSurahMeta(nextSurahNum);
        
        if (nextMeta) {
          // Fetch surah to get verse count, then start playing
          fetchSurah(nextSurahNum).then(surahData => {
            playAyahInternal(
              nextSurahNum,
              1,
              nextMeta.name,
              surahData.verses.length,
              reciter
            );
            // Dispatch event to navigate UI to the new surah
            window.dispatchEvent(new CustomEvent('audio-next-surah', { 
              detail: { nextSurah: nextSurahNum } 
            }));
          }).catch(err => {
            console.error('Failed to load next surah:', err);
            setState(prev => ({ ...prev, isPlaying: false, currentAyah: null }));
          });
        } else {
          setState(prev => ({ ...prev, isPlaying: false, currentAyah: null }));
        }
      } else if (currentState.repeatMode === 'none') {
        // Stop at the end of surah
        setState(prev => ({ ...prev, isPlaying: false, currentAyah: null }));
      } else {
        // Stop at the end (end of Quran or no mode)
        setState(prev => ({ ...prev, isPlaying: false, currentAyah: null }));
      }
    };
    
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const failMessage = offline
      ? "You're offline and this ayah isn't downloaded. Connect, or download the surah to listen offline."
      : "Couldn't load this ayah. Check your connection and try again.";

    audio.onerror = () => {
      if (request !== requestRef.current) return;
      setState(prev => ({ ...prev, isLoading: false, isPlaying: false, error: failMessage }));
      console.error('Audio failed to load', audio.src);
    };

    audioRef.current = audio;

    try {
      await audio.play();
      if (request !== requestRef.current) return;
      setState(prev => ({ ...prev, isPlaying: true, isLoading: false, error: null }));
      preloadNext(surahNumber, ayahNumber, totalAyahs, reciterId).catch(() => undefined);
    } catch (err) {
      if (request !== requestRef.current) return;
      console.error('Failed to play audio:', err);
      // NotAllowedError means autoplay was blocked (no tap yet): not a fault the user needs to read about.
      const blocked = err instanceof DOMException && err.name === 'NotAllowedError';
      setState(prev => ({ ...prev, isLoading: false, isPlaying: false, error: blocked ? null : failMessage }));
    }
  }, [resolveSource, preloadNext]);

  const playAyah = useCallback(async (
    surahNumber: number,
    ayahNumber: number,
    surahName: string,
    totalAyahs: number,
    reciterId: string
  ) => {
    setCurrentReciter(reciterId);
    await playAyahInternal(surahNumber, ayahNumber, surahName, totalAyahs, reciterId);
  }, [playAyahInternal]);

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;
    
    if (state.isPlaying) {
      audioRef.current.pause();
      setState(prev => ({ ...prev, isPlaying: false }));
    } else {
      audioRef.current.play();
      setState(prev => ({ ...prev, isPlaying: true }));
    }
  }, [state.isPlaying]);

  const stopAudio = useCallback(() => {
    requestRef.current++;
    playbackClock.set(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setState(prev => ({
      ...prev,
      isPlaying: false,
      currentAyah: null,
      currentSurah: null,
      duration: 0,
    }));
  }, []);

  const playNext = useCallback(() => {
    if (state.currentAyah && state.currentAyah < state.totalAyahs && state.currentSurah) {
      playAyahInternal(
        state.currentSurah,
        state.currentAyah + 1,
        state.surahName,
        state.totalAyahs,
        currentReciter
      );
    }
  }, [state.currentAyah, state.totalAyahs, state.currentSurah, state.surahName, currentReciter, playAyahInternal]);

  const playNextSurah = useCallback((surahNumber?: number) => {
    const baseSurah = surahNumber ?? state.currentSurah;
    if (!baseSurah || baseSurah >= 114) return;
    const nextSurah = baseSurah + 1;
    const meta = getSurahMeta(nextSurah);
    if (!meta) return;
    fetchSurah(nextSurah).then((surahData) => {
      playAyahInternal(nextSurah, 1, meta.name, surahData.verses.length, currentReciter);
      window.dispatchEvent(new CustomEvent('audio-next-surah', { detail: { nextSurah } }));
    }).catch((error) => console.error('Failed to play next surah:', error));
  }, [state.currentSurah, currentReciter, playAyahInternal]);

  const playPreviousSurah = useCallback((surahNumber?: number) => {
    const baseSurah = surahNumber ?? state.currentSurah;
    if (!baseSurah || baseSurah <= 1) return;
    const previousSurah = baseSurah - 1;
    const meta = getSurahMeta(previousSurah);
    if (!meta) return;
    fetchSurah(previousSurah).then((surahData) => {
      playAyahInternal(previousSurah, 1, meta.name, surahData.verses.length, currentReciter);
      window.dispatchEvent(new CustomEvent('audio-next-surah', { detail: { nextSurah: previousSurah } }));
    }).catch((error) => console.error('Failed to play previous surah:', error));
  }, [state.currentSurah, currentReciter, playAyahInternal]);

  const playPrevious = useCallback(() => {
    if (state.currentAyah && state.currentAyah > 1 && state.currentSurah) {
      playAyahInternal(
        state.currentSurah,
        state.currentAyah - 1,
        state.surahName,
        state.totalAyahs,
        currentReciter
      );
    }
  }, [state.currentAyah, state.currentSurah, state.surahName, state.totalAyahs, currentReciter, playAyahInternal]);

  const seekTo = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      playbackClock.set(time);
    }
  }, []);

  const setRepeatMode = useCallback((mode: RepeatMode) => {
    setState(prev => ({ ...prev, repeatMode: mode }));
  }, []);

  const cycleRepeatMode = useCallback(() => {
    setState(prev => {
      // Order: continuous (next surah) → surah (repeat surah) → one (repeat ayah) → none (stop after surah)
      const modes: RepeatMode[] = ['continuous', 'surah', 'one', 'none'];
      const currentIndex = modes.indexOf(prev.repeatMode);
      const nextMode = modes[(currentIndex + 1) % modes.length];
      return { ...prev, repeatMode: nextMode };
    });
  }, []);

  const cycleSpeed = useCallback(() => {
    setState(prev => {
      const currentIndex = SPEED_OPTIONS.indexOf(prev.playbackSpeed);
      const nextIndex = (currentIndex + 1) % SPEED_OPTIONS.length;
      const newSpeed = SPEED_OPTIONS[nextIndex];
      if (audioRef.current) {
        audioRef.current.playbackRate = newSpeed;
      }
      return { ...prev, playbackSpeed: newSpeed };
    });
  }, []);

  const setReciter = useCallback((reciterId: string) => {
    setCurrentReciter(reciterId);
  }, []);

  const retry = useCallback(() => {
    const st = stateRef.current;
    if (st.currentSurah && st.currentAyah) {
      playAyahInternal(st.currentSurah, st.currentAyah, st.surahName, st.totalAyahs, reciterRef.current);
    }
  }, [playAyahInternal]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      if (preloadRef.current?.objectUrl) URL.revokeObjectURL(preloadRef.current.objectUrl);
    };
  }, []);

  return (
    <GlobalAudioContext.Provider value={{
      state,
      playAyah,
      togglePlay,
      stopAudio,
      playNext,
      playPrevious,
      playNextSurah,
      playPreviousSurah,
      seekTo,
      setRepeatMode,
      cycleRepeatMode,
      cycleSpeed,
      setReciter,
      retry,
      currentReciter,
    }}>
      {children}
    </GlobalAudioContext.Provider>
  );
}

export function useGlobalAudio() {
  const context = useContext(GlobalAudioContext);
  if (!context) {
    throw new Error('useGlobalAudio must be used within GlobalAudioProvider');
  }
  return context;
}
