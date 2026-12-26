/**
 * The audio position, published about 30–60 times a second while a recitation plays.
 *
 * It lives outside React state on purpose: if it sat in the global audio context, every screen using that context
 * (the reader with up to 286 verses, the player, ...) would re-render on every tick. Here only the components that
 * subscribe re-render: the verse being recited, and the player's progress bar at a coarser step.
 */
import { useSyncExternalStore } from 'react';

let time = 0;
const listeners = new Set<() => void>();

export const playbackClock = {
  /** Position in the current ayah's recording, in seconds (media time, independent of playback speed). */
  get: () => time,
  set(t: number) {
    if (t === time || !Number.isFinite(t)) return;
    time = t;
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

const noSubscribe = () => () => undefined;
const zero = () => 0;

/**
 * The playback position. With `enabled` false it returns 0 and never re-renders (for verses not being recited).
 * With `step` (seconds) the value is rounded down to that step, so the component re-renders only when it crosses
 * a step: use it for progress bars that do not need 30 updates a second.
 */
export function usePlaybackTime(enabled = true, step = 0): number {
  return useSyncExternalStore(
    enabled ? playbackClock.subscribe : noSubscribe,
    enabled ? () => (step > 0 ? Math.floor(time / step) * step : time) : zero,
    zero
  );
}
