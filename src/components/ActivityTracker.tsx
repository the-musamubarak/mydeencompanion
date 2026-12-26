import { useEffect, useRef } from 'react';
import { useGlobalAudio } from '@/hooks/useGlobalAudio';
import type { UserSettings } from '@/hooks/useLocalStorage';
import { recordVerseHeard } from '@/services/activity';

/**
 * Counts each verse the player reaches while playing, wherever the reader is in the app, so listening counts
 * toward the streak and the wraps. Renders nothing.
 */
export function ActivityTracker({ onUpdate }: { onUpdate: (update: (prev: UserSettings) => UserSettings) => void }) {
  const { state } = useGlobalAudio();
  const last = useRef('');
  useEffect(() => {
    if (!state.isPlaying || !state.currentSurah || !state.currentAyah) return;
    const key = `${state.currentSurah}:${state.currentAyah}`;
    if (key === last.current) return;
    last.current = key;
    const surah = state.currentSurah;
    onUpdate((prev) => recordVerseHeard(prev, surah, new Date()));
  }, [state.isPlaying, state.currentSurah, state.currentAyah, onUpdate]);
  return null;
}
