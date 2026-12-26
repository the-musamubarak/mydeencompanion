import { openShare } from '@/components/ShareSheet';
import { useState } from 'react';
import { Copy, Heart, Share2, BadgeCheck } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export interface HadithCardData {
  id: number;
  ar: string;
  en: string;
  transliteration?: string;
  who?: string;
  /** Citation line, e.g. "Sahih al-Bukhari 1" */
  ref: string;
  /** Exact references found for an older hand-picked hadith */
  verified?: string[];
  featured?: boolean;
}

interface HadithCardProps {
  hadith: HadithCardData;
  favourite: boolean;
  onToggleFavourite: (id: number) => void;
}

/** One hadith: Arabic (collapsible when long), translation, narrator and citation, with favourite, copy and share. */
export function HadithCard({ hadith, favourite, onToggleFavourite }: HadithCardProps) {
  const [open, setOpen] = useState(false);
  const longArabic = hadith.ar.length > 260;
  const plain = `${hadith.ar}\n\n${hadith.en}\n\n${hadith.who ? hadith.who + ' · ' : ''}${hadith.ref}`;

  const share = () => {
    openShare({ kind: 'Hadith', arabic: hadith.ar, translation: hadith.en, reference: hadith.ref, note: hadith.who, text: plain });
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(plain); toast({ title: 'Copied to clipboard' }); } catch { toast({ title: 'Could not copy', variant: 'destructive' }); }
  };

  return (
    <article className="card-premium overflow-hidden" data-hadith-id={hadith.id}>
      <div className="px-5 pb-3 pt-5">
        {hadith.featured && (
          <p className="mb-2 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Well-known hadith
          </p>
        )}
        <p
          dir="rtl"
          lang="ar"
          className={cn('font-quran text-[1.6rem] leading-[2.4rem] text-foreground', longArabic && !open && 'line-clamp-3')}
        >
          {hadith.ar}
        </p>
        {longArabic && (
          <button type="button" onClick={() => setOpen((v) => !v)} className="mt-1 text-sm font-semibold text-primary focus-visible:outline-none focus-visible:underline" aria-expanded={open}>
            {open ? 'Show less' : 'Read the full Arabic'}
          </button>
        )}
      </div>

      <div className="space-y-2 border-t border-border/70 px-5 py-4">
        {hadith.transliteration && <p className="text-[0.95rem] italic leading-relaxed text-primary">{hadith.transliteration}</p>}
        <p className="text-[1.02rem] leading-relaxed text-foreground">{hadith.en}</p>
        <p className="text-sm text-muted-foreground">
          {hadith.who && <span>{hadith.who} · </span>}
          <span className="font-semibold text-foreground/80">{hadith.ref}</span>
        </p>
        {hadith.verified && hadith.verified.length > 0 && (
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <BadgeCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Found in {hadith.verified.join(' and ')}
          </p>
        )}
      </div>

      <div className="flex items-center gap-1 border-t border-border/60 px-3 py-1.5">
        <button
          type="button"
          onClick={() => onToggleFavourite(hadith.id)}
          aria-pressed={favourite}
          aria-label={favourite ? 'Remove from favourites' : 'Add to favourites'}
          className="flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Heart className={cn('h-6 w-6', favourite && 'text-destructive')} fill={favourite ? 'currentColor' : 'none'} strokeWidth={1.6} />
        </button>
        <button type="button" onClick={copy} aria-label="Copy hadith" className="flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Copy className="h-5 w-5" strokeWidth={1.6} />
        </button>
        <button type="button" onClick={share} aria-label="Share hadith" className="flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Share2 className="h-5 w-5" strokeWidth={1.6} />
        </button>
      </div>
    </article>
  );
}
