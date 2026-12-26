import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookmarkX, ChevronRight, Folder, FolderOpen, Inbox, Library, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { surahList } from '@/services/quranService';
import type { UserSettings } from '@/hooks/useLocalStorage';

interface Props {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

type Bookmark = UserSettings['bookmarkedVerses'][number];

const ALL = 'all';
const UNSORTED = 'unsorted';
const surahById = new Map(surahList.map((s) => [s.id, s]));
const byOrder = (a: Bookmark, b: Bookmark) => a.surahId - b.surahId || a.verseNumber - b.verseNumber;
const versesLabel = (n: number) => `${n} ${n === 1 ? 'verse' : 'verses'}`;

/** Saved verses, sorted into collections the reader names themselves (the kit's Bookmark screen). */
export function BookmarksPage({ settings, onUpdateSettings }: Props) {
  const { collectionId } = useParams();
  return collectionId ? (
    <CollectionView id={collectionId} settings={settings} onUpdateSettings={onUpdateSettings} />
  ) : (
    <CollectionsView settings={settings} onUpdateSettings={onUpdateSettings} />
  );
}

function CollectionsView({ settings, onUpdateSettings }: Props) {
  const collections = settings.bookmarkCollections ?? [];
  const bookmarks = settings.bookmarkedVerses ?? [];
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const known = new Set(collections.map((c) => c.id));
  const unsorted = bookmarks.filter((b) => !b.collection || !known.has(b.collection)).length;

  const add = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const id = `c${Date.now().toString(36)}`;
    onUpdateSettings({ ...settings, bookmarkCollections: [...collections, { id, name: trimmed }] });
    setName('');
    setAdding(false);
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title="Bookmarks" back showSettings={false} />
      <div className="px-4">
        <ul className="divide-y divide-border">
          <li>
            {adding ? (
              <form onSubmit={add} className="flex items-center gap-2 py-3">
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                  placeholder="Name, e.g. Daily or For Jumuah"
                  aria-label="New collection name"
                  className="h-12 min-w-0 flex-1 rounded-xl border border-border bg-card px-3.5 text-[0.95rem] outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/10"
                />
                <button type="submit" disabled={!name.trim()} className="h-12 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  Add
                </button>
                <button type="button" onClick={() => { setAdding(false); setName(''); }} className="h-12 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  Cancel
                </button>
              </form>
            ) : (
              <button type="button" onClick={() => setAdding(true)} className="flex w-full items-center gap-3.5 rounded-xl py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[0.9rem] bg-primary text-primary-foreground">
                  <Plus className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="text-[1rem] font-medium text-violet-deep">Add new collection</span>
              </button>
            )}
          </li>
          <CollectionRow to={`/bookmarks/${ALL}`} icon={Library} name="All bookmarks" count={bookmarks.length} />
          {collections.map((c) => (
            <CollectionRow key={c.id} to={`/bookmarks/${c.id}`} icon={Folder} name={c.name} count={bookmarks.filter((b) => b.collection === c.id).length} />
          ))}
          {unsorted > 0 && collections.length > 0 && <CollectionRow to={`/bookmarks/${UNSORTED}`} icon={Inbox} name="Not in a collection" count={unsorted} />}
        </ul>
        {bookmarks.length === 0 && (
          <p className="px-1 pt-4 text-sm leading-relaxed text-muted-foreground">
            Tap the bookmark on any verse while you read. It shows up here, and you can sort it into a collection.
          </p>
        )}
      </div>
    </div>
  );
}

function CollectionRow({ to, icon: Icon, name, count }: { to: string; icon: typeof Folder; name: string; count: number }) {
  return (
    <li>
      <Link to={to} className="flex items-center gap-3.5 rounded-xl py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[0.9rem] bg-lapis-soft text-lapis">
          <Icon className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[1rem] font-medium text-foreground">{name}</span>
          <span className="block text-[0.82rem] text-muted-foreground">{versesLabel(count)}</span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
    </li>
  );
}

function CollectionView({ id, settings, onUpdateSettings }: Props & { id: string }) {
  const navigate = useNavigate();
  const collections = settings.bookmarkCollections ?? [];
  const bookmarks = settings.bookmarkedVerses ?? [];
  const known = new Set(collections.map((c) => c.id));
  const collection = collections.find((c) => c.id === id);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(collection?.name ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const title = id === ALL ? 'All bookmarks' : id === UNSORTED ? 'Not in a collection' : collection?.name;
  if (!title) {
    return (
      <div className="min-h-screen bg-background pb-32">
        <PageHeader title="Bookmarks" back showSettings={false} />
        <p className="px-5 pt-6 text-muted-foreground">This collection no longer exists.</p>
      </div>
    );
  }

  const items = bookmarks
    .filter((b) => (id === ALL ? true : id === UNSORTED ? !b.collection || !known.has(b.collection) : b.collection === id))
    .sort(byOrder);

  const same = (a: Bookmark, b: Bookmark) => a.surahId === b.surahId && a.verseNumber === b.verseNumber;
  const move = (b: Bookmark, to: string) =>
    onUpdateSettings({ ...settings, bookmarkedVerses: bookmarks.map((x) => (same(x, b) ? { surahId: x.surahId, verseNumber: x.verseNumber, ...(to ? { collection: to } : {}) } : x)) });
  const remove = (b: Bookmark) => onUpdateSettings({ ...settings, bookmarkedVerses: bookmarks.filter((x) => !same(x, b)) });

  const rename = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onUpdateSettings({ ...settings, bookmarkCollections: collections.map((c) => (c.id === id ? { ...c, name: trimmed } : c)) });
    setRenaming(false);
  };
  // Deleting a collection keeps its verses bookmarked; they just become unsorted.
  const deleteCollection = () => {
    onUpdateSettings({
      ...settings,
      bookmarkCollections: collections.filter((c) => c.id !== id),
      bookmarkedVerses: bookmarks.map((b) => (b.collection === id ? { surahId: b.surahId, verseNumber: b.verseNumber } : b)),
    });
    navigate('/bookmarks', { replace: true });
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title={title} back showSettings={false} />
      <div className="px-4">
        {collection && (
          <div className="flex flex-wrap items-center gap-2 pb-2">
            {renaming ? (
              <form onSubmit={rename} className="flex w-full items-center gap-2">
                <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={40} aria-label="Collection name" className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-card px-3.5 outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/10" />
                <button type="submit" disabled={!draft.trim()} className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Save</button>
              </form>
            ) : (
              <>
                <button type="button" onClick={() => { setDraft(collection.name); setRenaming(true); }} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-lapis-soft px-4 text-sm font-medium text-lapis focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Pencil className="h-4 w-4" aria-hidden="true" /> Rename
                </button>
                <button
                  type="button"
                  onClick={() => (confirmDelete ? deleteCollection() : setConfirmDelete(true))}
                  className={'inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ' + (confirmDelete ? 'bg-destructive text-destructive-foreground' : 'bg-muted text-muted-foreground')}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> {confirmDelete ? 'Tap again to delete' : 'Delete collection'}
                </button>
                {confirmDelete && <p className="w-full px-1 text-xs text-muted-foreground">Its verses stay bookmarked and move to "Not in a collection".</p>}
              </>
            )}
          </div>
        )}

        <ul className="divide-y divide-border">
          {items.map((b) => {
            const s = surahById.get(b.surahId);
            if (!s) return null;
            const where = b.collection && known.has(b.collection) ? b.collection : '';
            return (
              <li key={`${b.surahId}:${b.verseNumber}`} className="py-2.5">
                <div className="flex items-center gap-3">
                  <Link to={`/quran/${b.surahId}?ayah=${b.verseNumber}`} className="flex min-w-0 flex-1 items-center gap-3.5 rounded-xl py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="star-number shrink-0" aria-hidden="true">{s.id}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[1rem] font-medium text-foreground">{s.name}</span>
                      <span className="block text-[0.72rem] font-medium uppercase tracking-wide text-muted-foreground">Ayah {b.verseNumber} of {s.versesCount}</span>
                    </span>
                    <span className="font-quran text-[1.3rem] text-violet-deep" lang="ar">{s.arabicName}</span>
                  </Link>
                  <button type="button" onClick={() => remove(b)} aria-label={`Remove bookmark from ${s.name} ayah ${b.verseNumber}`} className="grid h-11 w-10 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <BookmarkX className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
                {collections.length > 0 && (
                  <label className="ml-[3.1rem] mt-1 inline-flex items-center gap-1.5 text-[0.8rem] text-muted-foreground">
                    <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="sr-only">Collection for {s.name} ayah {b.verseNumber}</span>
                    <select value={where} onChange={(e) => move(b, e.target.value)} className="rounded-lg bg-transparent py-1 pr-1 font-medium text-violet-deep outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <option value="">Not in a collection</option>
                      {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </label>
                )}
              </li>
            );
          })}
        </ul>
        {items.length === 0 && (
          <p className="px-1 pt-4 text-sm leading-relaxed text-muted-foreground">
            {id === ALL || id === UNSORTED
              ? 'No bookmarks yet. Tap the bookmark on any verse while you read.'
              : 'Nothing here yet. Open "All bookmarks" and choose this collection for a verse.'}
          </p>
        )}
      </div>
    </div>
  );
}
