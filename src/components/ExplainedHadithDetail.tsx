import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Copy, Heart, Share2 } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { openShare } from '@/components/ShareSheet';
import { hadithLangOf } from '@/components/hadith/ExplainedList';
import { HADITH_SOURCE, loadExplainedHadith, toFavouriteId, type ExplainedHadith } from '@/services/hadeethenc';
import { LANGUAGES, langClass } from '@/services/translations';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { UserSettings } from '@/hooks/useLocalStorage';

interface Props {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

const action = 'flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** One hadith with its grade, source, explanation and lessons. */
export function ExplainedHadithDetail({ settings, onUpdateSettings }: Props) {
  const id = Number(useParams().hadithId);
  const wanted = hadithLangOf(settings);
  const [englishFor, setEnglishFor] = useState(0);
  const lang = englishFor === id ? 'en' : wanted;
  const [hadith, setHadith] = useState<ExplainedHadith | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    setFailed(false);
    loadExplainedHadith(id, lang)
      .then((h) => { if (live) { if (h) setHadith(h); else setFailed(true); } })
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [id, lang]);

  const favourites = settings.favoriteHadiths ?? [];
  const fav = toFavouriteId(id);
  const saved = favourites.includes(fav);
  const toggle = () => onUpdateSettings({ ...settings, favoriteHadiths: saved ? favourites.filter((f) => f !== fav) : [...favourites, fav] });

  const citation = hadith ? [hadith.source, hadith.grade] : [];
  const plain = hadith ? `${hadith.arabic}\n\n${hadith.text}\n\n${citation.join('\n')}\n${HADITH_SOURCE}` : '';
  const copy = async () => {
    try { await navigator.clipboard.writeText(plain); toast({ title: 'Copied to clipboard' }); } catch { toast({ title: 'Could not copy', variant: 'destructive' }); }
  };
  const share = () => hadith && openShare({ kind: 'Hadith', arabic: hadith.arabic, translation: hadith.text, reference: HADITH_SOURCE, note: citation.join(', '), text: plain });

  const name = LANGUAGES[wanted].language;
  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title="Hadith" back />
      <div className="space-y-4 px-4">
        {failed && <p className="card-premium p-4 text-sm text-muted-foreground">This hadith didn’t load. Go back and open it again.</p>}
        {!hadith && !failed && <div className="h-72 animate-pulse rounded-2xl bg-muted" aria-hidden="true" />}
        {hadith && !failed && (
          <article className={cn('space-y-4', langClass(hadith.lang))} lang={hadith.lang}>
            {hadith.lang !== wanted && englishFor !== id && (
              <p className="px-1 font-sans text-sm text-muted-foreground" lang="en">Not translated into {name} yet, so this is the English.</p>
            )}
            <div className="card-premium overflow-hidden">
              <p dir="rtl" lang="ar" className="px-5 pb-4 pt-5 font-quran text-[1.6rem] leading-[2.5rem] text-foreground">{hadith.arabic}</p>
              <div className="border-t border-border/70 px-5 py-4">
                <p className="whitespace-pre-line text-[1.02rem] leading-relaxed text-foreground">{hadith.text}</p>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="font-sans text-muted-foreground" lang="en">Grade</dt>
                  <dd className="font-semibold text-foreground"><bdi>{hadith.grade}</bdi></dd>
                  <dt className="font-sans text-muted-foreground" lang="en">Reference</dt>
                  <dd className="text-foreground"><bdi>{hadith.source}</bdi></dd>
                </dl>
                <p className="mt-3 font-sans text-xs text-muted-foreground" lang="en">{HADITH_SOURCE}</p>
              </div>
              <div className="flex items-center gap-1 border-t border-border/60 px-3 py-1.5">
                <button type="button" onClick={toggle} aria-pressed={saved} aria-label={saved ? 'Remove from favourites' : 'Add to favourites'} className={action}>
                  <Heart className={cn('h-6 w-6', saved && 'text-destructive')} fill={saved ? 'currentColor' : 'none'} strokeWidth={1.6} />
                </button>
                <button type="button" onClick={copy} aria-label="Copy hadith" className={action}><Copy className="h-5 w-5" strokeWidth={1.6} /></button>
                <button type="button" onClick={share} aria-label="Share hadith" className={action}><Share2 className="h-5 w-5" strokeWidth={1.6} /></button>
              </div>
            </div>

            <section className="px-1">
              <h2 className="text-[1.05rem] font-semibold text-violet-deep" lang="en">Explanation</h2>
              {hadith.explanation ? (
                <p className="mt-2 whitespace-pre-line text-[0.98rem] leading-relaxed text-foreground">{hadith.explanation}</p>
              ) : (
                <div className="mt-2 font-sans" lang="en">
                  <p className="text-sm text-muted-foreground">The explanation isn’t available in {name} yet.</p>
                  <button type="button" onClick={() => setEnglishFor(id)} className="mt-3 h-11 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                    Read it in English
                  </button>
                </div>
              )}
            </section>

            {hadith.lessons.length > 0 && (
              <section className="px-1">
                <h2 className="text-[1.05rem] font-semibold text-violet-deep" lang="en">What we learn</h2>
                <ul className="mt-2 list-disc space-y-2 pl-5 text-[0.98rem] leading-relaxed text-foreground marker:text-primary">
                  {hadith.lessons.map((l, i) => <li key={i}>{l}</li>)}
                </ul>
              </section>
            )}
            <p className="px-1 pb-2 font-sans text-xs text-muted-foreground" lang="en">{HADITH_SOURCE}</p>
          </article>
        )}
      </div>
    </div>
  );
}
