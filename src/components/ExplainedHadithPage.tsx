import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight, Search } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { HadithTitles, LanguageChips, hadithLangOf } from '@/components/hadith/ExplainedList';
import { HADITH_SOURCE, foldText, loadHadithLibrary, type HadithLibrary, type Topic } from '@/services/hadeethenc';
import { langClass } from '@/services/translations';
import { cn } from '@/lib/utils';
import type { UserSettings } from '@/hooks/useLocalStorage';

interface Props {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

/** Explained hadith: the main topics and a search, or one topic with the topics inside it. */
export function ExplainedHadithPage({ settings, onUpdateSettings }: Props) {
  const topicId = Number(useParams().topicId) || 0;
  const lang = hadithLangOf(settings);
  const [loaded, setLoaded] = useState<{ lang: string; library: HadithLibrary } | null>(null);
  const [failed, setFailed] = useState(false);
  // Copied into the address, so the results are still there after opening a hadith and coming back. The box itself uses
  // its own state: address changes arrive late (React transitions), which dropped letters while typing.
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const search = (text: string) => {
    setQuery(text);
    setParams(text ? { q: text } : {}, { replace: true });
  };

  useEffect(() => {
    let live = true;
    setFailed(false);
    loadHadithLibrary(lang).then((library) => live && setLoaded({ lang, library })).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [lang]);

  const library = loaded?.lang === lang ? loaded.library : null;
  const topic = library && topicId ? library.topic(topicId) : undefined;
  const topics: Topic[] = library ? (topicId ? library.children(topicId) : library.roots) : [];
  const searchable = useMemo(() => library?.all.map((h) => ({ h, text: foldText(h.title) })) ?? [], [library]);
  const words = foldText(query).split(/\s+/).filter(Boolean);
  const searching = !topicId && words.length > 0;
  const items = !library ? [] : searching
    ? searchable.filter((x) => words.every((w) => x.text.includes(w))).map((x) => x.h)
    : topicId ? library.inTopic(topicId) : [];

  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title={topicId ? topic?.title ?? 'Hadith' : 'Explained hadith'} back />
      <div className="space-y-5 px-4">
        {!topicId && (
          <div className="space-y-3">
            <LanguageChips value={lang} onChange={(l) => onUpdateSettings({ ...settings, hadithLanguage: l })} />
            <label className="search-field">
              <input
                type="text"
                value={query}
                onChange={(e) => search(e.target.value)}
                placeholder="Search hadith titles"
                className="h-full w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                aria-label="Search hadith titles"
              />
              <Search className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </label>
          </div>
        )}

        {failed && <p className="card-premium p-4 text-sm text-muted-foreground">The hadith didn’t load. Go back and open this page again.</p>}
        {!library && !failed && Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-muted" aria-hidden="true" />)}

        {library && !searching && topics.length > 0 && (
          <ul className={cn('card-premium divide-y divide-border overflow-hidden', langClass(lang))} aria-label="Topics">
            {topics.map((t) => (
              <li key={t.id}>
                <Link to={`/hadith/explained/topic/${t.id}`} className="flex min-h-[3.5rem] items-center gap-3 px-4 py-3 focus-visible:bg-accent/40 focus-visible:outline-none">
                  <span className="min-w-0 flex-1" lang={lang}>{t.title}</span>
                  <span className="text-sm tabular-nums text-muted-foreground" aria-label={`${t.count} hadith`}>{t.count.toLocaleString('en')}</span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {items.length > 0 && (
          <section>
            <h2 className="mb-1 px-1 text-sm font-semibold text-muted-foreground">
              {searching ? `${items.length.toLocaleString('en')} found` : `${items.length.toLocaleString('en')} hadith in this topic`}
            </h2>
            <HadithTitles key={`${lang}-${topicId}-${query}`} items={items} lang={lang} />
          </section>
        )}
        {library && searching && items.length === 0 && (
          <p className="py-10 text-center text-muted-foreground">No title matches “{query}”. Try a shorter word, or change the language above.</p>
        )}
        {library && topicId > 0 && !topic && (
          <p className="card-premium p-4 text-sm text-muted-foreground">This topic has no hadith in the chosen language yet.</p>
        )}

        <p className="px-1 pb-2 text-xs leading-relaxed text-muted-foreground">{HADITH_SOURCE}</p>
      </div>
    </div>
  );
}
