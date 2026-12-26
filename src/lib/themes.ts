import type { ColorTheme } from '@/hooks/useLocalStorage';

// `swatch` classes are literal strings so Tailwind keeps them in the build.
export const COLOR_THEMES: { id: ColorTheme; name: string; swatch: string }[] = [
  { id: 'teal', name: 'Teal & Cream', swatch: 'bg-gradient-to-br from-[#04585a] via-[#146c6c] to-[#f6f1eb]' },
  { id: 'emerald', name: 'Majestic Emerald', swatch: 'bg-gradient-to-br from-[#064e30] via-[#12804c] to-[#d9a93a]' },
  { id: 'sage', name: 'Sage & Gold', swatch: 'bg-gradient-to-br from-[#5c7860] via-[#8fa893] to-[#b08d57]' },
  { id: 'ocean', name: 'Ocean', swatch: 'bg-gradient-to-br from-sky-700 via-cyan-500 to-teal-300' },
  { id: 'royal', name: 'Royal', swatch: 'bg-gradient-to-br from-violet-700 via-purple-500 to-fuchsia-400' },
  { id: 'sunset', name: 'Sunset', swatch: 'bg-gradient-to-br from-orange-600 via-amber-500 to-rose-400' },
  { id: 'rose', name: 'Rose', swatch: 'bg-gradient-to-br from-rose-700 via-pink-500 to-orange-300' },
  { id: 'midnight', name: 'Midnight', swatch: 'bg-gradient-to-br from-slate-800 via-indigo-600 to-sky-400' },
];
