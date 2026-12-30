import { useState } from 'react';
import { cn } from '@/lib/utils';
import { langClass, splitMarks, type ContentLang } from '@/services/translations';

interface TranslationTextProps {
  verseId: number;
  text: string;
  notes?: string;
  lang: ContentLang;
}

/** The translation of one ayah, with the translator's notes folded underneath. */
export function TranslationText({ verseId, text, notes, lang }: TranslationTextProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn('px-4 pb-4', langClass(lang))}>
      <p className="text-[0.95rem] leading-relaxed text-foreground" lang={lang}>
        {splitMarks(text).map((part, i) =>
          part.mark ? <sup key={i} className="mx-px text-[0.68em] font-medium text-primary">{part.text}</sup> : <span key={i}>{part.text}</span>
        )}
      </p>
      {notes && (
        <>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={`${open ? 'Hide' : 'Show'} the translator's notes for verse ${verseId}`}
            className="-mb-2 -ml-2 mt-0.5 inline-flex h-11 items-center rounded-full px-2 font-sans text-[0.82rem] font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {open ? 'Hide notes' : 'Notes'}
          </button>
          {open && (
            <p lang={lang} className="mt-1 whitespace-pre-line rounded-2xl bg-muted/70 px-4 py-3 text-[0.85rem] leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
              {notes}
            </p>
          )}
        </>
      )}
    </div>
  );
}
