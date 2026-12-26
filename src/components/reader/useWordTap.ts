import { useCallback, type MouseEvent } from 'react';
import type { QuranVerse } from '@/services/quranService';
import { wordIndexAtPoint } from '@/services/wordStudy';

/**
 * Finds the word under a tap from the text position, so the reader does not need an element around each of the
 * thousands of words in a long surah.
 */
export function useWordTap(verse: QuranVerse, onWord: (ayah: number, word: number) => void) {
  return useCallback(
    (e: MouseEvent<HTMLElement>) => {
      if (window.getSelection()?.isCollapsed === false) return; // selecting text, not tapping a word
      const word = wordIndexAtPoint(e.currentTarget, verse.text, e.clientX, e.clientY);
      if (word !== null) onWord(verse.id, word);
    },
    [verse, onWord]
  );
}
