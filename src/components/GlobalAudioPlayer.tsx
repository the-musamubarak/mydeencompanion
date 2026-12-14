import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Loader2,
  Repeat,
  Repeat1,
  Gauge,
  Volume2,
  Music
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { useGlobalAudio } from '@/hooks/useGlobalAudio';
import { getSurahMeta, fetchSurah } from '@/services/quranService';

export function GlobalAudioPlayer() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    state,
    playAyah,
    togglePlay,
    playNextSurah,
    playPreviousSurah,
    seekTo,
    cycleRepeatMode,
    cycleSpeed,
    currentReciter,
  } = useGlobalAudio();

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Check if we're on a surah page
  const surahMatch = location.pathname.match(/^\/quran\/(\d+)$/);
  const currentPageSurah = surahMatch ? parseInt(surahMatch[1]) : null;
  const currentPageMeta = currentPageSurah ? getSurahMeta(currentPageSurah) : null;

  // Play from start handler
  const handlePlayFromStart = useCallback(async () => {
    if (!currentPageSurah || !currentPageMeta) return;
    
    try {
      const surahData = await fetchSurah(currentPageSurah);
      playAyah(
        currentPageSurah,
        1,
        currentPageMeta.name,
        surahData.verses.length,
        currentReciter
      );
    } catch (err) {
      console.error('Failed to start playback:', err);
    }
  }, [currentPageSurah, currentPageMeta, currentReciter, playAyah]);

  // Listen for next surah event
  useEffect(() => {
    const handleNextSurah = (e: CustomEvent<{ nextSurah: number }>) => {
      navigate(`/quran/${e.detail.nextSurah}`);
    };
    
    window.addEventListener('audio-next-surah', handleNextSurah as EventListener);
    return () => {
      window.removeEventListener('audio-next-surah', handleNextSurah as EventListener);
    };
  }, [navigate]);

  // Determine if audio is active
  const isAudioActive = state.currentAyah !== null;
  
  // Only show player on surah pages (/quran/:id)
  const shouldShow = currentPageSurah !== null;
  
  if (!shouldShow) return null;

  // If no audio playing but on surah page, show "ready to play" state
  const showReadyState = !isAudioActive && currentPageSurah;

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed bottom-20 left-0 right-0 z-50 px-4"
    >
      <div className="max-w-lg mx-auto bg-card/95 backdrop-blur-lg border border-border rounded-2xl p-4 shadow-xl">
        {showReadyState ? (
          // Ready to play state
          <>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Music className="w-4 h-4 text-primary shrink-0" />
                <span className="text-sm font-medium text-foreground truncate">
                  {currentPageMeta?.name || 'Surah'} - Ready to play
                </span>
              </div>
            </div>
            
            {/* Controls */}
            <div className="flex items-center justify-center gap-1">
              {/* Speed */}
              <Button
                variant="ghost"
                size="icon"
                onClick={cycleSpeed}
                className="h-9 w-9 relative"
                title={`Speed: ${state.playbackSpeed}x`}
              >
                <Gauge className="w-4 h-4" />
                <span className="absolute -bottom-0.5 text-[9px] font-bold text-primary">
                  {state.playbackSpeed}x
                </span>
              </Button>
              
              {/* Repeat */}
              <Button
                variant="ghost"
                size="icon"
                onClick={cycleRepeatMode}
                className={cn("h-9 w-9 relative", "text-primary")}
                title={`Mode: ${state.repeatMode === 'continuous' ? 'Next Surah (→)' : state.repeatMode === 'surah' ? 'Repeat Surah (S)' : state.repeatMode === 'one' ? 'Repeat Ayah (1)' : 'Stop after Surah'}`}
              >
                {state.repeatMode === 'one' ? (
                  <Repeat1 className="w-4 h-4" />
                ) : (
                  <Repeat className="w-4 h-4" />
                )}
                <span className="absolute -bottom-0.5 text-[8px] font-bold text-primary">
                  {state.repeatMode === 'continuous' ? '→' : state.repeatMode === 'surah' ? 'S' : state.repeatMode === 'one' ? '1' : '⏹'}
                </span>
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => currentPageSurah && playPreviousSurah(currentPageSurah)}
                disabled={!currentPageSurah || currentPageSurah <= 1}
                className="h-9 w-9"
                title="Previous surah"
              >
                <SkipBack className="w-4 h-4" />
              </Button>
              
              <Button
                variant="default"
                size="icon"
                onClick={handlePlayFromStart}
                className="h-12 w-12 rounded-full bg-primary hover:bg-primary/90"
              >
                <Play className="w-5 h-5 text-primary-foreground ml-0.5" fill="currentColor" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => currentPageSurah && playNextSurah(currentPageSurah)}
                disabled={!currentPageSurah || currentPageSurah >= 114}
                className="h-9 w-9"
                title="Next surah"
              >
                <SkipForward className="w-4 h-4" />
              </Button>
            </div>
          </>
        ) : (
          // Active playback state
          <>
            {/* Now Playing Info */}
            <div className="flex items-center justify-between mb-3">
              <button 
                onClick={() => state.currentSurah && navigate(`/quran/${state.currentSurah}`)}
                className="flex items-center gap-2 flex-1 min-w-0"
              >
                <Volume2 className="w-4 h-4 text-primary shrink-0" />
                <span className="text-sm font-medium text-foreground truncate">
                  {state.surahName} - Ayah {state.currentAyah}
                </span>
              </button>
            </div>
            
            {/* Progress Bar */}
            <div className="mb-3">
              <Slider
                value={[state.currentTime]}
                max={state.duration || 100}
                step={0.1}
                onValueChange={([value]) => seekTo(value)}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>{formatTime(state.currentTime)}</span>
                <span>{formatTime(state.duration)}</span>
              </div>
            </div>
            
            {/* Controls */}
            <div className="flex items-center justify-center gap-1">
              {/* Speed */}
              <Button
                variant="ghost"
                size="icon"
                onClick={cycleSpeed}
                className="h-9 w-9 relative"
                title={`Speed: ${state.playbackSpeed}x`}
              >
                <Gauge className="w-4 h-4" />
                <span className="absolute -bottom-0.5 text-[9px] font-bold text-primary">
                  {state.playbackSpeed}x
                </span>
              </Button>
              
              {/* Repeat */}
              <Button
                variant="ghost"
                size="icon"
                onClick={cycleRepeatMode}
                className={cn("h-9 w-9 relative", "text-primary")}
                title={`Mode: ${state.repeatMode === 'continuous' ? 'Next Surah (→)' : state.repeatMode === 'surah' ? 'Repeat Surah (S)' : state.repeatMode === 'one' ? 'Repeat Ayah (1)' : 'Stop after Surah'}`}
              >
                {state.repeatMode === 'one' ? (
                  <Repeat1 className="w-4 h-4" />
                ) : (
                  <Repeat className="w-4 h-4" />
                )}
                <span className="absolute -bottom-0.5 text-[8px] font-bold text-primary">
                  {state.repeatMode === 'continuous' ? '→' : state.repeatMode === 'surah' ? 'S' : state.repeatMode === 'one' ? '1' : '⏹'}
                </span>
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => playPreviousSurah()}
                disabled={!state.currentSurah || state.currentSurah <= 1}
                className="h-9 w-9"
                title="Previous surah"
              >
                <SkipBack className="w-4 h-4" />
              </Button>

              <Button
                variant="default"
                size="icon"
                onClick={togglePlay}
                className="h-12 w-12 rounded-full bg-primary hover:bg-primary/90"
              >
                {state.isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-primary-foreground" />
                ) : state.isPlaying ? (
                  <Pause className="w-5 h-5 text-primary-foreground" fill="currentColor" />
                ) : (
                  <Play className="w-5 h-5 text-primary-foreground ml-0.5" fill="currentColor" />
                )}
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => playNextSurah()}
                disabled={!state.currentSurah || state.currentSurah >= 114}
                className="h-9 w-9"
                title="Next surah"
              >
                <SkipForward className="w-4 h-4" />
              </Button>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
