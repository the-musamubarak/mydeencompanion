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
} from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { useGlobalAudio } from '@/hooks/useGlobalAudio';
import { usePlaybackTime } from '@/hooks/playbackClock';
import { getSurahMeta, fetchSurah, getReciter } from '@/services/quranService';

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
    retry,
    currentReciter,
  } = useGlobalAudio();
  // A quarter-second step is plenty for the progress bar and keeps this player from re-rendering every frame.
  const currentTime = usePlaybackTime(state.currentAyah !== null, 0.25);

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

  const reciter = getReciter(currentReciter);
  const initials = reciter.name.split(' ').filter((w) => /^[A-Z]/.test(w)).slice(-2).map((w) => w[0]).join('');
  const surahNo = isAudioActive ? state.currentSurah : currentPageSurah;
  const repeatLabel =
    state.repeatMode === 'continuous' ? 'Then the next surah' : state.repeatMode === 'surah' ? 'Repeat this surah' : state.repeatMode === 'one' ? 'Repeat this ayah' : 'Stop after this surah';

  const ctl = 'grid h-11 w-11 place-items-center rounded-full text-white/85 hover:bg-white/10 disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70';

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed bottom-0 left-0 right-0 z-50 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      {/* The player is always dark (ink), in light and dark mode, so the saffron reads as "now" */}
      <div
        className="dark mx-auto max-w-lg rounded-[1.6rem] bg-[#121931] px-4 pb-2.5 pt-3.5 text-white shadow-[0_20px_40px_-14px_rgba(40,14,90,.55)] ring-1 ring-white/5"
        role="region"
        aria-label="Recitation player"
        // The slider's track uses --secondary: a faint white on ink
        style={{ '--secondary': '0 0% 100% / 0.15' } as React.CSSProperties}
      >
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="grid h-[2.6rem] w-[2.6rem] shrink-0 place-items-center rounded-[0.9rem] bg-gradient-to-br from-[#DF98FA] to-[#9055FF] text-sm font-semibold">
            {initials}
          </span>
          <button
            type="button"
            onClick={() => surahNo && navigate(`/quran/${surahNo}`)}
            className="min-w-0 flex-1 text-left"
          >
            <span className="block truncate text-[0.92rem] font-medium">
              {isAudioActive ? `${state.surahName} · Ayah ${state.currentAyah} of ${state.totalAyahs}` : `${currentPageMeta?.name ?? 'Surah'} · Ready to play`}
            </span>
            <span className="block truncate text-[0.78rem] text-[#A19CC5]">{reciter.name}</span>
          </button>
          <button
            type="button"
            onClick={isAudioActive ? togglePlay : handlePlayFromStart}
            aria-label={isAudioActive && state.isPlaying ? 'Pause' : 'Play'}
            className="grid h-[2.9rem] w-[2.9rem] shrink-0 place-items-center rounded-full bg-[#F9B091] text-[#240F4F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {isAudioActive && state.isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : isAudioActive && state.isPlaying ? (
              <Pause className="h-5 w-5" fill="currentColor" aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden="true" />
            )}
          </button>
        </div>

        {isAudioActive && state.error && (
          <div role="alert" className="mt-3 flex items-start gap-3 rounded-xl bg-white/10 p-3 text-sm">
            <span className="flex-1">{state.error}</span>
            <button type="button" onClick={retry} className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#240F4F]">
              Try again
            </button>
          </div>
        )}

        {isAudioActive && (
          <div className="mt-3 flex items-center gap-2.5 text-[0.72rem] tabular-nums text-[#A19CC5]">
            <span className="w-8">{formatTime(currentTime)}</span>
            <Slider
              value={[currentTime]}
              max={state.duration || 100}
              step={0.1}
              onValueChange={([value]) => seekTo(value)}
              className="flex-1"
              aria-label="Position in this ayah"
            />
            <span className="w-8 text-right">{formatTime(state.duration)}</span>
          </div>
        )}

        <div className="mt-1 flex items-center justify-between">
          <button type="button" onClick={cycleSpeed} className={cn(ctl, 'flex w-auto items-center px-3 text-xs font-semibold tabular-nums')} aria-label={`Speed ${state.playbackSpeed} times. Change speed`}>
            <Gauge className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
            {state.playbackSpeed}×
          </button>
          <div className="flex items-center">
            <button
              type="button"
              className={ctl}
              onClick={() => (isAudioActive ? playPreviousSurah() : currentPageSurah && playPreviousSurah(currentPageSurah))}
              disabled={!surahNo || surahNo <= 1}
              aria-label="Previous surah"
            >
              <SkipBack className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className={ctl}
              onClick={() => (isAudioActive ? playNextSurah() : currentPageSurah && playNextSurah(currentPageSurah))}
              disabled={!surahNo || surahNo >= 114}
              aria-label="Next surah"
            >
              <SkipForward className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <button type="button" onClick={cycleRepeatMode} className={cn(ctl, 'flex w-auto items-center gap-1.5 px-3 text-xs')} aria-label={`${repeatLabel}. Change`}>
            {state.repeatMode === 'one' ? <Repeat1 className="h-4 w-4" aria-hidden="true" /> : <Repeat className="h-4 w-4" aria-hidden="true" />}
            <span className="hidden min-[380px]:inline">{repeatLabel}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
