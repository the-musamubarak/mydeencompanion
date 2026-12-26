import { useEffect, useLayoutEffect, useState } from 'react';
import { Coordinates, PrayerTimes, CalculationMethod } from 'adhan';
import type { UserSettings, ThemeMode } from '@/hooks/useLocalStorage';

export function resolveThemeMode(settings: UserSettings): ThemeMode {
  return settings.themeMode ?? (settings.darkMode ? 'dark' : 'light');
}

/** Dark between sunset (Maghrib) and sunrise; falls back to 18:00–06:00 without a location. */
function isNightNow(settings: UserSettings, now = new Date()): boolean {
  const loc = settings.cachedLocation;
  if (loc) {
    try {
      const pt = new PrayerTimes(new Coordinates(loc.lat, loc.lng), now, CalculationMethod.MuslimWorldLeague());
      return now < pt.sunrise || now >= pt.maghrib;
    } catch {
      // fall through to the fixed schedule
    }
  }
  const h = now.getHours();
  return h < 6 || h >= 18;
}

/**
 * Applies dark class, appearance mode (amoled / sepia) and colour theme to <html> before paint.
 * Returns whether the UI is currently dark.
 */
export function useAppearance(settings: UserSettings): boolean {
  const mode = resolveThemeMode(settings);
  const [night, setNight] = useState(() => isNightNow(settings));

  // Auto mode re-evaluates every minute
  useEffect(() => {
    if (mode !== 'auto') return;
    const tick = () => setNight(isNightNow(settings));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, settings.cachedLocation?.lat, settings.cachedLocation?.lng]);

  const isDark = mode === 'dark' || mode === 'amoled' || (mode === 'auto' && night);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    // One identity now; the attribute stays so the appearance-mode selectors keep their specificity.
    root.setAttribute('data-theme', 'deen');
    if (mode === 'amoled' || mode === 'sepia') root.setAttribute('data-mode', mode);
    else root.removeAttribute('data-mode');

    const meta = document.querySelector('meta[name="theme-color"]');
    const bg = getComputedStyle(root).getPropertyValue('--background').trim();
    if (meta && bg) meta.setAttribute('content', `hsl(${bg})`);
  }, [isDark, mode]);

  return isDark;
}
