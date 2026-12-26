import { openShare } from '@/components/ShareSheet';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Copy, RotateCcw, Share2 } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { getHisn, type DuaChapter, type DuaItem } from '@/services/contentLibrary';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

function DuaCard({ item, source }: { item: DuaItem; source: string }) {
  const [count, setCount] = useState(0);
  const done = item.repeat > 1 && count >= item.repeat;
  const text = `${item.ar}\n\n${item.tr ? item.tr + '\n\n' : ''}${item.en}\n\n${source}`;

  return (
    <article className="card-premium overflow-hidden">
      <div className="space-y-3 px-5 pb-4 pt-5">
        {item.note && <p className="rounded-xl bg-accent px-3 py-2 text-sm text-accent-foreground">{item.note}</p>}
        <p dir="rtl" lang="ar" className="font-quran text-[1.6rem] leading-[2.5rem] text-foreground">{item.ar}</p>
      </div>
      <div className="space-y-2 border-t border-border/70 px-5 py-4">
        {item.tr && <p className="text-[0.95rem] leading-relaxed text-turquoise-strong">{item.tr}</p>}
        <p className="text-[1.02rem] leading-relaxed text-foreground">{item.en}</p>
      </div>
      <div className="flex items-center gap-1 border-t border-border/60 px-3 py-1.5">
        {item.repeat > 1 && (
          <>
            <button
              type="button"
              onClick={() => setCount((c) => Math.min(item.repeat, c + 1))}
              disabled={done}
              aria-label={`Count a repetition. ${count} of ${item.repeat} done`}
              className={cn('flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', done ? 'bg-turquoise-soft text-turquoise' : 'bg-turquoise-strong text-turquoise-on active:scale-95')}
            >
              {done ? <><Check className="h-4 w-4" /> Done</> : <>{count} / {item.repeat} · Tap</>}
            </button>
            {count > 0 && (
              <button type="button" onClick={() => setCount(0)} aria-label="Reset the count" className="flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <RotateCcw className="h-5 w-5" />
              </button>
            )}
          </>
        )}
        <span className="flex-1" />
        <button type="button" aria-label="Copy dua" onClick={async () => { try { await navigator.clipboard.writeText(text); toast({ title: 'Copied to clipboard' }); } catch { toast({ title: 'Could not copy', variant: 'destructive' }); } }} className="flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Copy className="h-5 w-5" strokeWidth={1.6} />
        </button>
        <button type="button" aria-label="Share dua" onClick={() => openShare({ kind: 'Dua', arabic: item.ar, translation: item.en, reference: source, text })} className="flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Share2 className="h-5 w-5" strokeWidth={1.6} />
        </button>
      </div>
    </article>
  );
}

export function DuaChapterPage() {
  const { chapterId = '' } = useParams();
  const [chapter, setChapter] = useState<DuaChapter | null | undefined>(undefined);
  const [source, setSource] = useState('');

  useEffect(() => {
    setChapter(undefined);
    getHisn()
      .then((h) => {
        setSource('Hisn al-Muslim');
        setChapter(h.groups.flatMap((g) => g.chapters).find((c) => String(c.id) === chapterId) ?? null);
      })
      .catch(() => setChapter(null));
  }, [chapterId]);

  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title="Duas" back />
      <div className="space-y-3 px-4">
        {chapter === undefined && Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-56 animate-pulse rounded-2xl bg-muted" aria-hidden="true" />)}
        {chapter === null && <p className="card-premium p-4 text-sm text-muted-foreground">This dua could not be found.</p>}
        {chapter && (
          <>
            <h2 className="px-1 font-sans text-xl font-semibold leading-snug text-foreground">{chapter.title}</h2>
            {chapter.items.map((item, i) => <DuaCard key={i} item={item} source={source} />)}
          </>
        )}
      </div>
    </div>
  );
}
