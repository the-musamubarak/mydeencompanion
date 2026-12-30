import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronRight } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { iconFor } from '@/components/hadith/topicIcons';
import { getHadithIndex, type HadithIndex } from '@/services/contentLibrary';
import { allHadiths } from '@/data/hadithData';
import { LanguageTiles, hadithLangOf } from '@/components/hadith/ExplainedList';
import type { UserSettings } from '@/hooks/useLocalStorage';

interface HadithPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

/** Hadith home: the explained hadith in the reader's language, the classic collections, then every topic as a tile. */
export function HadithPage({ settings, onUpdateSettings }: HadithPageProps) {
  const [index, setIndex] = useState<HadithIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    getHadithIndex().then(setIndex).catch(() => setFailed(true));
  }, []);

  const q = query.trim().toLowerCase();
  const matches = (name: string) => !q || name.toLowerCase().includes(q);
  const lang = hadithLangOf(settings);
  const collections = [
    { id: 'essential', name: 'Essential Hadith', count: allHadiths.length, hint: 'Hand-picked, with source references' },
    ...(index?.collections ?? []).map((c) => ({ id: c.id, name: c.name, count: c.count, hint: c.id === 'nawawi' ? 'The classic forty, plus two' : 'Words of Allah in the Prophet’s ﷺ speech' })),
  ].filter((c) => matches(c.name));
  const topics = (index?.topics ?? []).filter((t) => matches(t.name));

  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title="Hadith" />
      <div className="space-y-5 px-4">
        <label className="search-field">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, e.g. patience, charity, parents..."
            className="h-full w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            aria-label="Search hadith topics"
          />
          <Search className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        </label>

        {!q && (
          <section aria-labelledby="explained-h">
            <h2 id="explained-h" className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Hadith with explanations</h2>
            <LanguageTiles value={lang} onChange={(l) => onUpdateSettings({ ...settings, hadithLanguage: l })} />
          </section>
        )}

        {collections.length > 0 && (
          <section aria-labelledby="collections-h">
            <h2 id="collections-h" className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Collections</h2>
            <div className="space-y-3">
              {collections.map(({ id, name, count, hint }) => {
                const Icon = iconFor(id);
                return (
                  <Link key={id} to={`/hadith/${id}`} className="card-premium flex items-center gap-4 p-4 transition-transform active:scale-[0.99]">
                    <span className="icon-tile h-14 w-14 shrink-0 rounded-xl"><Icon className="h-7 w-7" strokeWidth={1.5} aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg text-foreground">{name}</span>
                      <span className="block truncate text-sm text-muted-foreground">{count} hadith · {hint}</span>
                    </span>
                    <ChevronRight className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <section aria-labelledby="topics-h">
          <h2 id="topics-h" className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Topics</h2>
          {failed && <p className="card-premium p-4 text-sm text-muted-foreground">The hadith library could not be loaded. Close and reopen the app, then try again.</p>}
          {!index && !failed && (
            <div className="grid grid-cols-2 gap-3" aria-busy="true">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-[4.75rem] animate-pulse rounded-2xl bg-muted" />)}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            {topics.map(({ id, name, count }) => {
              const Icon = iconFor(id);
              return (
                <Link key={id} to={`/hadith/${id}`} className="card-premium flex flex-col items-start gap-2.5 p-3.5 transition-transform active:scale-[0.98] min-[430px]:flex-row min-[430px]:items-center min-[430px]:gap-3">
                  <span className="icon-tile h-12 w-12 shrink-0 rounded-xl"><Icon className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" /></span>
                  <span className="min-w-0">
                    <span className="block text-[0.95rem] font-medium leading-snug text-foreground">{name}</span>
                    <span className="block text-xs text-muted-foreground">{count} hadith</span>
                  </span>
                </Link>
              );
            })}
          </div>
          {index && collections.length === 0 && topics.length === 0 && <p className="py-10 text-center text-muted-foreground">Nothing matches "{query}"</p>}
        </section>

        <p className="px-1 pb-2 text-xs leading-relaxed text-muted-foreground">
          Hadith are taken from Sahih al-Bukhari, Sahih Muslim, an-Nawawi’s Forty and the Forty Hadith Qudsi. Explained hadith come from HadeethEnc.com. See About for sources and licences.
        </p>
      </div>
    </div>
  );
}
