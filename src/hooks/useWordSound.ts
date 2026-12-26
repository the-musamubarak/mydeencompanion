import { useCallback, useEffect, useRef, useState } from 'react';

export type SoundState = 'idle' | 'loading' | 'playing' | 'error';

/** Plays one short recording at a time. Stops by itself when `url` changes or the owner closes. */
export function useWordSound(url: string | null) {
  const [state, setState] = useState<SoundState>('idle');
  const audio = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    const a = audio.current;
    audio.current = null;
    if (a) {
      a.onplaying = a.onended = a.onerror = null;
      a.pause();
    }
    setState('idle');
  }, []);

  useEffect(() => stop, [url, stop]);

  const play = useCallback(() => {
    if (!url) return;
    stop();
    const a = new Audio(url);
    audio.current = a;
    setState('loading');
    const fail = () => { if (audio.current === a) setState('error'); };
    a.onplaying = () => setState('playing');
    a.onended = () => setState('idle');
    a.onerror = fail;
    a.play().catch(fail);
  }, [url, stop]);

  return { state, play, stop };
}
