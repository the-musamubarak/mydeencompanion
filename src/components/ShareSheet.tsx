import { useEffect, useRef, useState } from 'react';
import { Copy, Download, ImageIcon, Loader2, Type } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  SHARE_THEMES, TooLongForImage, downloadCardImage, renderShareCard, shareCardImage, shareText,
  type ShareContent, type ShareResult, type ShareTheme,
} from '@/services/shareImage';

/**
 * One share sheet for the whole app. Anything shareable calls openShare({...}); <ShareSheetHost /> (mounted once
 * in App) shows the image preview and the actions.
 */
type Listener = (c: ShareContent) => void;
let listener: Listener | null = null;
export function openShare(content: ShareContent) {
  listener?.(content);
}

const THEME_KEY = 'share-theme';

function report(result: ShareResult, what: 'image' | 'text') {
  if (result === 'saved') toast({ title: 'Image saved', description: 'Find it in Documents › My Deen Companion.' });
  else if (result === 'copied') toast({ title: 'Copied to clipboard' });
  else if (result === 'failed') toast({ title: `Couldn't share the ${what}`, description: 'Try again, or copy the text instead.', variant: 'destructive' });
}

export function ShareSheetHost() {
  const [content, setContent] = useState<ShareContent | null>(null);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ShareTheme>(() => (localStorage.getItem(THEME_KEY) as ShareTheme) || 'violet');
  const [preview, setPreview] = useState<string | null>(null);
  const [tooLong, setTooLong] = useState(false);
  const [busy, setBusy] = useState<null | 'image' | 'text' | 'save'>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    listener = (c) => { setContent(c); setOpen(true); };
    return () => { listener = null; };
  }, []);

  // Redraw when the content or the style changes
  useEffect(() => {
    if (!open || !content) return;
    let live = true;
    setPreview(null);
    renderShareCard(content, theme)
      .then((cv) => {
        if (!live) return;
        canvas.current = cv;
        setPreview(cv.toDataURL('image/png'));
      })
      .catch((e) => { if (live) { setTooLong(e instanceof TooLongForImage); setPreview(''); } });
    return () => { live = false; };
  }, [content, theme, open]);

  const pickTheme = (t: ShareTheme) => {
    setTheme(t);
    try { localStorage.setItem(THEME_KEY, t); } catch { /* private mode */ }
  };

  const run = async (kind: 'image' | 'text' | 'save') => {
    if (!content || busy) return;
    setBusy(kind);
    try {
      if (kind === 'text') report(await shareText(content.text, content.reference), 'text');
      else if (canvas.current) {
        const result = kind === 'image' ? await shareCardImage(content, canvas.current) : await downloadCardImage(content, canvas.current);
        report(result, 'image');
        if (result === 'shared') setOpen(false);
      }
    } finally {
      setBusy(null);
    }
  };

  const copy = async () => {
    if (!content) return;
    try { await navigator.clipboard.writeText(content.text); toast({ title: 'Copied to clipboard' }); }
    catch { toast({ title: "Couldn't copy", variant: 'destructive' }); }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="bottom" className="max-h-[94vh] overflow-y-auto rounded-t-[2rem] border-0 bg-background px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-muted-foreground/30" aria-hidden="true" />
        <SheetHeader className="mb-3 text-left">
          <SheetTitle className="font-sans text-[1.35rem] font-semibold text-violet-deep">Share {content?.reference.startsWith('Source:') ? 'hadith' : content?.reference}</SheetTitle>
          <SheetDescription className="text-[0.85rem]">Share it as an image, or as text.</SheetDescription>
        </SheetHeader>

        <div className="grid h-[46vh] place-items-center">
          {preview ? (
            <img src={preview} alt={`Share image for ${content?.reference}`} className="max-h-[46vh] w-auto max-w-full rounded-[1.25rem] shadow-[0_18px_34px_-18px_rgba(36,15,79,.55)]" />
          ) : preview === '' ? (
            <p className="p-6 text-center text-sm text-muted-foreground">{tooLong ? 'This is too long for an image. Share or copy the text instead.' : 'The image couldn\'t be drawn. You can still share the text.'}</p>
          ) : (
            <Loader2 className="h-7 w-7 animate-spin text-primary" aria-label="Drawing the image" />
          )}
        </div>

        <div role="radiogroup" aria-label="Image style" className="mt-4 flex items-center justify-center gap-4">
          {SHARE_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={theme === t.id}
              onClick={() => pickTheme(t.id)}
              className="flex flex-col items-center gap-1.5 rounded-xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                className={cn('h-10 w-10 rounded-full border-2 transition-transform', theme === t.id ? 'scale-110 border-primary' : 'border-border')}
                style={{ background: t.swatch }}
              />
              <span className={cn('text-[0.75rem]', theme === t.id ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{t.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => run('image')}
          disabled={!preview || !!busy}
          className="kit-gradient mt-5 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full text-[1.02rem] font-semibold disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
        >
          {busy === 'image' ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <ImageIcon className="h-5 w-5" aria-hidden="true" />}
          Share image
        </button>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {[
            { label: 'Share text', icon: Type, onClick: () => run('text'), disabled: !!busy },
            { label: 'Copy text', icon: Copy, onClick: copy, disabled: false },
            { label: 'Save image', icon: Download, onClick: () => run('save'), disabled: !preview || !!busy },
          ].map(({ label, icon: Icon, onClick, disabled }) => (
            <button
              key={label}
              type="button"
              onClick={onClick}
              disabled={disabled}
              className="flex h-[4.25rem] flex-col items-center justify-center gap-1 rounded-2xl border border-border bg-card text-[0.8rem] font-medium text-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon className="h-5 w-5 text-lapis" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
