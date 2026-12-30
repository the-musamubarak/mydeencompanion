import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { HadithCard, type HadithCardData } from '@/components/HadithCard';
import { StarBadge } from '@/components/ui/star-badge';
import { surahList } from '@/services/quranService';
import { allHadiths } from '@/data/hadithData';
import { getAllLibraryHadith } from '@/services/contentLibrary';
import { UserSettings } from '@/hooks/useLocalStorage';
import { hadithLangOf } from '@/components/hadith/ExplainedList';
import { HADITH_SOURCE, fromFavouriteId, loadHadithLibrary, toFavouriteId, type HadithTitle } from '@/services/hadeethenc';
import { langClass, type ContentLang } from '@/services/translations';
import { cn } from '@/lib/utils';

interface FavoritesPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

type Tab = 'verses' | 'surahs' | 'hadith';

export function FavoritesPage({ settings, onUpdateSettings }: FavoritesPageProps) {
  const favoriteVerses = settings.favoriteVerses ?? [];
  const [tab, setTab] = useState<Tab>(favoriteVerses.length || !(settings.favoriteSurahs ?? []).length ? 'verses' : 'surahs');
  const [library, setLibrary] = useState<HadithCardData[] | null>(null);
  const favoriteSurahs = settings.favoriteSurahs || [];
  const favoriteHadiths = settings.favoriteHadiths || [];

  // Saved hadith can come from the original hand-picked set or the new library; resolve both.
  useEffect(() => {
    if (!favoriteHadiths.length) { setLibrary([]); return; }
    getAllLibraryHadith()
      .then((all) => setLibrary(all.map((h) => ({ id: h.id, ar: h.ar, en: h.en, who: h.who, ref: h.ref }))))
      .catch(() => setLibrary([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [favoriteHadiths.length > 0]);

  // Explained hadith: titles in the reader's language, or in English when not translated yet
  const [explained, setExplained] = useState<(HadithTitle & { lang: ContentLang })[]>([]);
  const lang = hadithLangOf(settings);
  useEffect(() => {
    const ids = (settings.favoriteHadiths ?? []).map(fromFavouriteId).filter((id): id is number => id !== null);
    if (!ids.length) { setExplained([]); return; }
    let live = true;
    Promise.all([loadHadithLibrary(lang), loadHadithLibrary('en')])
      .then(([own, english]) => live && setExplained(ids.flatMap((id) => {
        const mine = own.byId.get(id);
        const h = mine ?? english.byId.get(id);
        return h ? [{ ...h, lang: mine ? lang : ('en' as const) }] : [];
      })))
      .catch(() => live && setExplained([]));
    return () => { live = false; };
  }, [settings.favoriteHadiths, lang]);

  const hadith = useMemo<HadithCardData[]>(() => {
    const legacy: HadithCardData[] = allHadiths.map((h) => ({ id: h.id, ar: h.arabic, en: h.translation, transliteration: h.transliteration, who: h.narrator, ref: h.source }));
    const byId = new Map([...legacy, ...(library ?? [])].map((h) => [h.id, h]));
    return favoriteHadiths.map((id) => byId.get(id)).filter((h): h is HadithCardData => !!h);
  }, [favoriteHadiths, library]);

  const surahs = surahList.filter((s) => favoriteSurahs.includes(s.id));
  const removeSurah = (id: number) => onUpdateSettings({ ...settings, favoriteSurahs: favoriteSurahs.filter((f) => f !== id) });
  const removeHadith = (id: number) => onUpdateSettings({ ...settings, favoriteHadiths: favoriteHadiths.filter((f) => f !== id) });
  const verses = [...favoriteVerses].sort((a, b) => a.surahId - b.surahId || a.verseNumber - b.verseNumber);
  const removeVerse = (v: { surahId: number; verseNumber: number }) =>
    onUpdateSettings({ ...settings, favoriteVerses: favoriteVerses.filter((f) => !(f.surahId === v.surahId && f.verseNumber === v.verseNumber)) });
  const tabs: { id: Tab; label: string }[] = [
    { id: 'verses', label: `Verses (${verses.length})` },
    { id: 'surahs', label: `Surahs (${surahs.length})` },
    { id: 'hadith', label: `Hadith (${favoriteHadiths.length})` },
  ];

  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title="Favourites" back />
      <div className="space-y-4 px-4">
        <div className="segmented" role="tablist" aria-label="Favourites">
          {tabs.map((t) => (
            <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>

        {tab === 'verses' && (
          <ul className="divide-y divide-border">
            {verses.map((v) => {
              const s = surahList.find((x) => x.id === v.surahId);
              if (!s) return null;
              return (
                <li key={`${v.surahId}:${v.verseNumber}`} className="flex items-center gap-1 py-1">
                  <Link to={`/quran/${v.surahId}?ayah=${v.verseNumber}`} className="flex min-w-0 flex-1 items-center gap-3.5 rounded-xl py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="star-number shrink-0" aria-hidden="true">{s.id}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[1rem] font-medium text-foreground">{s.name}</span>
                      <span className="block text-[0.72rem] font-medium uppercase tracking-wide text-muted-foreground">Ayah {v.verseNumber} of {s.versesCount}</span>
                    </span>
                    <span className="font-quran text-[1.3rem] text-violet-deep" lang="ar">{s.arabicName}</span>
                  </Link>
                  <button type="button" onClick={() => removeVerse(v)} aria-label={`Remove ${s.name} ayah ${v.verseNumber} from favourites`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-destructive hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Heart className="h-5 w-5" fill="currentColor" strokeWidth={1.6} />
                  </button>
                </li>
              );
            })}
            {verses.length === 0 && <EmptyState text="No favourite verses yet. Tap the heart on any verse while you read." to="/quran" cta="Open the Quran" />}
          </ul>
        )}

        {tab === 'surahs' && (
          <ul className="space-y-3">
            {surahs.map((s) => (
              <li key={s.id} className="card-premium flex items-center">
                <Link to={`/quran/${s.id}`} className="flex min-w-0 flex-1 items-center gap-3.5 p-4 focus-visible:outline-none focus-visible:bg-accent/40">
                  <StarBadge n={s.id} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[1.05rem] text-foreground">{s.name}</span>
                    <span className="block text-sm text-muted-foreground">{s.versesCount} verses</span>
                  </span>
                  <span className="font-quran text-2xl text-primary" lang="ar">{s.arabicName}</span>
                </Link>
                <button type="button" onClick={() => removeSurah(s.id)} aria-label={`Remove ${s.name} from favourites`} className="flex h-14 w-14 shrink-0 items-center justify-center text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                  <Heart className="h-6 w-6" fill="currentColor" strokeWidth={1.6} />
                </button>
              </li>
            ))}
            {surahs.length === 0 && <EmptyState text="No favourite surahs yet. Tap the heart next to a surah in The Quran." to="/quran" cta="Browse the Quran" />}
          </ul>
        )}

        {tab === 'hadith' && (
          <div className="space-y-3">
            {hadith.map((h) => <HadithCard key={h.id} hadith={h} favourite onToggleFavourite={removeHadith} />)}
            {explained.map((h) => (
              <div key={h.id} className="card-premium flex items-center">
                <Link to={`/hadith/explained/${h.id}`} lang={h.lang} className={cn('min-w-0 flex-1 p-4 text-[0.98rem] leading-relaxed text-foreground focus-visible:bg-accent/40 focus-visible:outline-none', langClass(h.lang))}>
                  <span className="line-clamp-4">{h.title}</span>
                  <span className="mt-1 block font-sans text-xs text-muted-foreground" lang="en">{HADITH_SOURCE}</span>
                </Link>
                <button type="button" onClick={() => removeHadith(toFavouriteId(h.id))} aria-label="Remove hadith from favourites" className="flex h-14 w-14 shrink-0 items-center justify-center text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                  <Heart className="h-6 w-6" fill="currentColor" strokeWidth={1.6} />
                </button>
              </div>
            ))}
            {hadith.length === 0 && favoriteHadiths.length === 0 && <EmptyState text="No favourite hadith yet. Tap the heart on any hadith to keep it here." to="/hadith" cta="Browse hadith" />}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ text, to, cta }: { text: string; to: string; cta: string }) {
  return (
    <div className="card-premium flex flex-col items-center gap-3 px-6 py-10 text-center">
      <Heart className="h-10 w-10 text-muted-foreground" strokeWidth={1.3} aria-hidden="true" />
      <p className="text-muted-foreground">{text}</p>
      <Link to={to} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">{cta}</Link>
    </div>
  );
}
