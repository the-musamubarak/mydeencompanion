import { useState, type FormEvent } from 'react';
import { Check, Folder, Inbox, Plus } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
  /** e.g. "Al-Kahf · Ayah 46" */
  verseLabel: string;
  collections: { id: string; name: string }[];
  /** The collection the verse is in now ('' = none). */
  current: string;
  onChoose: (collectionId: string) => void;
  onCreate: (name: string) => void;
}

/** Opens after a verse is bookmarked in the reader: the verse is already saved, this only says where. */
export function CollectionPicker({ open, onClose, verseLabel, collections, current, onChoose, onCreate }: Props) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');

  const create = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate(trimmed);
    setName('');
    setAdding(false);
    onClose();
  };

  const options = [{ id: '', name: 'Not in a collection' }, ...collections];

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) { setAdding(false); setName(''); onClose(); } }}>
      <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto rounded-t-[1.5rem] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" aria-hidden="true" />
        <SheetTitle className="text-[1.1rem] font-semibold text-foreground">Bookmarked</SheetTitle>
        <SheetDescription className="text-sm text-muted-foreground">{verseLabel} · choose a collection</SheetDescription>

        <ul className="mt-3 divide-y divide-border" role="radiogroup" aria-label="Collection">
          {options.map((c) => {
            const on = current === c.id;
            const Icon = c.id ? Folder : Inbox;
            return (
              <li key={c.id || 'none'}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => { onChoose(c.id); onClose(); }}
                  className="flex w-full items-center gap-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-[0.85rem]', on ? 'bg-primary text-primary-foreground' : 'bg-lapis-soft text-lapis')}>
                    <Icon className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className={cn('min-w-0 flex-1 truncate text-[0.98rem]', on ? 'font-semibold text-violet-deep' : 'font-medium text-foreground')}>{c.name}</span>
                  {on && <Check className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
          <li>
            {adding ? (
              <form onSubmit={create} className="flex items-center gap-2 py-3">
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                  placeholder="Name, e.g. Daily"
                  aria-label="New collection name"
                  className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-card px-3.5 text-[0.95rem] outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/10"
                />
                <button type="submit" disabled={!name.trim()} className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  Create
                </button>
              </form>
            ) : (
              <button type="button" onClick={() => setAdding(true)} className="flex w-full items-center gap-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[0.85rem] border border-dashed border-primary/50 text-primary">
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-[0.98rem] font-medium text-violet-deep">New collection</span>
              </button>
            )}
          </li>
        </ul>
      </SheetContent>
    </Sheet>
  );
}
