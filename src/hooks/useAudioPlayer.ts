import { useState, useRef, useCallback, useEffect } from 'react';

interface AudioPlayerState {
  isPlaying: boolean;
  currentAyah: number;
  duration: number;
  currentTime: number;
  isLoading: boolean;
  error: string | null;
}

interface UseAudioPlayerReturn {
  state: AudioPlayerState;
  play: (ayahNumber: number, audioUrl: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  seekTo: (time: number) => void;
  playNext: () => void;
  playPrevious: () => void;
  setPlaylist: (urls: { ayahNumber: number; url: string }[]) => void;
}

export function useAudioPlayer(): UseAudioPlayerReturn {
  const [state, setState] = useState<AudioPlayerState>({
    isPlaying: false,
    currentAyah: 0,
    duration: 0,
    currentTime: 0,
    isLoading: false,
    error: null
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playlistRef = useRef<{ ayahNumber: number; url: string }[]>([]);
  const currentIndexRef = useRef(0);

  // Initialize audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      
      audioRef.current.addEventListener('loadstart', () => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
      });
      
      audioRef.current.addEventListener('canplay', () => {
        setState(prev => ({ ...prev, isLoading: false }));
      });
      
      audioRef.current.addEventListener('timeupdate', () => {
        if (audioRef.current) {
          setState(prev => ({ ...prev, currentTime: audioRef.current!.currentTime }));
        }
      });
      
      audioRef.current.addEventListener('durationchange', () => {
        if (audioRef.current) {
          setState(prev => ({ ...prev, duration: audioRef.current!.duration }));
        }
      });
      
      audioRef.current.addEventListener('ended', () => {
        // Auto-play next ayah
        if (currentIndexRef.current < playlistRef.current.length - 1) {
          currentIndexRef.current++;
          const next = playlistRef.current[currentIndexRef.current];
          if (next && audioRef.current) {
            audioRef.current.src = next.url;
            audioRef.current.play().catch((err) => console.error('Auto-advance failed:', err));
            setState(prev => ({ ...prev, currentAyah: next.ayahNumber }));
          }
        } else {
          setState(prev => ({ ...prev, isPlaying: false, currentAyah: 0 }));
        }
      });
      
      audioRef.current.addEventListener('error', () => {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: 'Failed to load audio' 
        }));
      });
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  const setPlaylist = useCallback((urls: { ayahNumber: number; url: string }[]) => {
    playlistRef.current = urls;
    currentIndexRef.current = 0;
  }, []);

  const play = useCallback((ayahNumber: number, audioUrl: string) => {
    if (audioRef.current) {
      // Find index in playlist
      const index = playlistRef.current.findIndex(p => p.ayahNumber === ayahNumber);
      if (index !== -1) {
        currentIndexRef.current = index;
      }
      
      audioRef.current.src = audioUrl;
      audioRef.current.play()
        .then(() => {
          setState(prev => ({ ...prev, isPlaying: true, currentAyah: ayahNumber }));
        })
        .catch(err => {
          console.error('Play error:', err);
          setState(prev => ({ ...prev, error: 'Failed to play audio' }));
        });
    }
  }, []);

  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setState(prev => ({ ...prev, isPlaying: false }));
    }
  }, []);

  const resume = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play()
        .then(() => {
          setState(prev => ({ ...prev, isPlaying: true }));
        })
        .catch(err => {
          console.error('Resume error:', err);
        });
    }
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setState(prev => ({ ...prev, isPlaying: false, currentAyah: 0, currentTime: 0 }));
    }
  }, []);

  const seekTo = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  }, []);

  const playNext = useCallback(() => {
    if (currentIndexRef.current < playlistRef.current.length - 1) {
      currentIndexRef.current++;
      const next = playlistRef.current[currentIndexRef.current];
      if (next) {
        play(next.ayahNumber, next.url);
      }
    }
  }, [play]);

  const playPrevious = useCallback(() => {
    if (currentIndexRef.current > 0) {
      currentIndexRef.current--;
      const prev = playlistRef.current[currentIndexRef.current];
      if (prev) {
        play(prev.ayahNumber, prev.url);
      }
    }
  }, [play]);

  return {
    state,
    play,
    pause,
    resume,
    stop,
    seekTo,
    playNext,
    playPrevious,
    setPlaylist
  };
}
