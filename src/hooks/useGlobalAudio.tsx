import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { getAudioUrl, getSurahMeta, fetchSurah } from '@/services/quranService';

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
  currentTime: number;
  duration: number;
  repeatMode: RepeatMode;
  playbackSpeed: number;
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
    currentTime: 0,
    duration: 0,
    repeatMode: repeatModeSetting || 'continuous', // Default to continuous - plays next surah
    playbackSpeed: 1,
  });

  // Sync repeat mode from settings - always update when setting changes
  useEffect(() => {
    if (repeatModeSetting) {
      setState(prev => ({ ...prev, repeatMode: repeatModeSetting }));
    }
  }, [repeatModeSetting]);

  const [currentReciter, setCurrentReciter] = useState('ar.alafasy');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Use refs for values needed in callbacks to avoid stale closures
  const stateRef = useRef(state);
  const reciterRef = useRef(currentReciter);
  
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  
  useEffect(() => {
    reciterRef.current = currentReciter;
  }, [currentReciter]);

  const playAyahInternal = useCallback(async (
    surahNumber: number,
    ayahNumber: number,
    surahName: string,
    totalAyahs: number,
    reciterId: string
  ) => {
    const audioUrl = getAudioUrl(surahNumber, ayahNumber, reciterId);
    
    // Clean up previous audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.onloadedmetadata = null;
      audioRef.current.onerror = null;
    }
    
    const audio = new Audio(audioUrl);
    audio.playbackRate = stateRef.current.playbackSpeed;
    
    audio.ontimeupdate = () => {
      setState(prev => ({ ...prev, currentTime: audio.currentTime }));
    };
    
    audio.onloadedmetadata = () => {
      setState(prev => ({ ...prev, duration: audio.duration, isLoading: false }));
    };
    
    audio.onended = () => {
      const currentState = stateRef.current;
      const reciter = reciterRef.current;
      
      console.log('Audio ended:', { 
        repeatMode: currentState.repeatMode, 
        currentAyah: currentState.currentAyah, 
        totalAyahs: currentState.totalAyahs,
        currentSurah: currentState.currentSurah
      });
      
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
    
    audio.onerror = () => {
      setState(prev => ({ ...prev, isLoading: false, isPlaying: false }));
      console.error('Audio failed to load');
    };
    
    audioRef.current = audio;
    setState(prev => ({
      ...prev,
      currentAyah: ayahNumber,
      currentSurah: surahNumber,
      surahName,
      totalAyahs,
      isLoading: true,
      currentTime: 0,
      duration: 0,
    }));
    
    try {
      await audio.play();
      setState(prev => ({ ...prev, isPlaying: true, isLoading: false }));
    } catch (err) {
      console.error('Failed to play audio:', err);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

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
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setState(prev => ({
      ...prev,
      isPlaying: false,
      currentAyah: null,
      currentSurah: null,
      currentTime: 0,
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
      setState(prev => ({ ...prev, currentTime: time }));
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

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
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
