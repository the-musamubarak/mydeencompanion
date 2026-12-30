import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { HADITH_COUNTS, type HadithTitle } from '@/services/hadeethenc';
import { LANGUAGES, getTranslation, langClass, type ContentLang } from '@/services/translations';
import type { UserSettings } from '@/hooks/useLocalStorage';

/** The hadith language follows the chosen translation until the reader picks another. */
export const hadithLangOf = (s: UserSettings): ContentLang => s.hadithLanguage ?? getTranslation(s.translationId).lang;

const PAGE = 30;
const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** Hadith titles, thirty at a time. Give it a key that changes with the list, so it starts from the top again. */
export function HadithTitles({ items, lang }: { items: HadithTitle[]; lang: ContentLang }) {
  const [limit, setLimit] = useState(PAGE);
  return (
    <>
      <ul className="divide-y divide-border">
        {items.slice(0, limit).map((h) => (
          <li key={h.id}>
            <Link to={`/hadith/explained/${h.id}`} className={cn('flex min-h-[3.5rem] items-center gap-3 rounded-xl px-1 py-3', focusRing)}>
              <span lang={lang} className={cn('line-clamp-3 min-w-0 flex-1 text-[0.98rem] leading-relaxed text-foreground', langClass(lang))}>{h.title}</span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      {items.length > limit && (
        <button type="button" onClick={() => setLimit(limit + PAGE)} className={cn('mt-3 h-12 w-full rounded-full border border-border text-[0.95rem] font-medium text-foreground', focusRing)}>
          Show more
        </button>
      )}
    </>
  );
}

const languages = Object.keys(LANGUAGES) as ContentLang[];

interface LanguageChoiceProps {
  value: ContentLang;
  onChange: (lang: ContentLang) => void;
}

/** One tile per language on the Hadith page; a tap opens the hadith in it. The language read last is marked. */
export function LanguageTiles({ value, onChange }: LanguageChoiceProps) {
  return (
    <ul className="grid grid-cols-2 gap-3">
      {languages.map((l, i) => {
        const { language, native } = LANGUAGES[l];
        const wide = i === languages.length - 1 && languages.length % 2 === 1;
        return (
          <li key={l} className={cn(wide && 'col-span-2')}>
            <Link
              to="/hadith/explained"
              onClick={() => onChange(l)}
              aria-label={`Hadith in ${language}, ${HADITH_COUNTS[l].toLocaleString('en')}`}
              aria-current={l === value ? 'true' : undefined}
              className={cn(
                'flex h-full min-h-[5.25rem] rounded-2xl p-4 transition-transform active:scale-[0.98]',
                wide ? 'items-center justify-between' : 'flex-col justify-between',
                l === value ? 'bg-primary text-primary-foreground' : 'card-premium text-foreground',
                focusRing, 'focus-visible:ring-offset-2'
              )}
            >
              <span className="text-[1.05rem] font-semibold leading-snug">
                <span lang={l} className={langClass(l)}>{native}</span>
                {native !== language && <span className={cn('ml-1.5 text-[0.8rem] font-normal', l === value ? 'opacity-90' : 'text-muted-foreground')}>{language}</span>}
              </span>
              <span className={cn('text-sm tabular-nums', l === value ? 'opacity-90' : 'text-muted-foreground')}>{HADITH_COUNTS[l].toLocaleString('en')} hadith</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** The same choice as a row of small buttons, for switching while reading. */
export function LanguageChips({ value, onChange }: LanguageChoiceProps) {
  return (
    <div role="group" aria-label="Hadith language" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]">
      {languages.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={l === value}
          aria-label={LANGUAGES[l].language}
          ref={(el) => { if (el && l === value) el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); }}
          onClick={() => onChange(l)}
          className={cn('h-11 shrink-0 rounded-full border px-4 text-[0.9rem] font-medium', langClass(l), focusRing, l === value ? 'border-transparent bg-primary text-primary-foreground' : 'border-border bg-card text-foreground')}
        >
          {LANGUAGES[l].native}
        </button>
      ))}
    </div>
  );
}
