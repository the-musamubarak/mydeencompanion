import { useEffect, useMemo, useState } from 'react';
import * as SheetPrimitive from '@radix-ui/react-dialog';
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, CirclePlay, Loader2, RotateCcw, Square, Volume2, X } from 'lucide-react';
import { Sheet, SheetOverlay, SheetPortal } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { getSurahMeta, type QuranVerse } from '@/services/quranService';
import { loadSurahExtras, type VerseExtras } from '@/services/quranDataService';
import {
  coreWords, loadAyahWords, loadRootPlaces, wordAudioUrl,
  type RootPlace, type StudyWord, type TajweedRule,
} from '@/services/wordStudy';
import { useWordSound } from '@/hooks/useWordSound';
import { runsToParts } from './readerText';

export interface StudyTarget {
  ayah: number;
  /** 0-based word in the ayah. */
  word: number;
}

interface Props {
  surah: number;
  surahName: string;
  verses: QuranVerse[];
  extras?: Record<number, VerseExtras>;
  target: StudyTarget | null;
  onChange: (target: StudyTarget | null) => void;
  /** Called before a word is played, so the recitation can pause. */
  onBeforeSound: () => void;
  onPlayAyah: (ayah: number) => void;
  /** Open another place in the Quran. */
  onOpenPlace: (place: RootPlace) => void;
}

type View = 'word' | 'root' | 'guide';
type Tab = 'meaning' | 'sound';

/** The word cut at the given code-point ends, each piece with its class. */
function colourPieces(text: string, classes: (string | undefined)[]) {
  const cps = Array.from(text);
  const out: { text: string; cls?: string }[] = [];
  cps.forEach((c, i) => {
    const last = out[out.length - 1];
    if (last && last.cls === classes[i]) last.text += c;
    else out.push({ text: c, cls: classes[i] });
  });
  return out;
}

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function WordSheet(p: Props) {
  const { surah, target, verses } = p;
  // Keep the last word on screen while the sheet slides away
  const [shown, setShown] = useState<StudyTarget | null>(target);
  useEffect(() => { if (target) setShown(target); }, [target]);
  const [tab, setTab] = useState<Tab>('meaning');
  const [view, setView] = useState<View>('word');
  useEffect(() => { if (!target) setView('word'); }, [target]);

  const at = target ?? shown;
  const verseIndex = at ? verses.findIndex((v) => v.id === at.ayah) : -1;
  const verse = verses[verseIndex];
  const words = useMemo(() => (verse ? coreWords(verse.text) : []), [verse]);
  const core = at ? words[at.word] : undefined;

  const [study, setStudy] = useState<{ ayah: number; words: StudyWord[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const ayah = at?.ayah;
  useEffect(() => {
    if (!ayah) return;
    let live = true;
    setFailed(false);
    loadAyahWords(surah, ayah)
      .then((w) => live && setStudy({ ayah, words: w }))
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [surah, ayah]);
  const info = study && study.ayah === ayah && at ? study.words[at.word] : undefined;

  const sound = useWordSound(target && info ? wordAudioUrl(surah, target.ayah, info.audio) : null);
  const toggleSound = () => {
    if (sound.state === 'playing' || sound.state === 'loading') return sound.stop();
    p.onBeforeSound();
    sound.play();
  };

  // Previous / next run on into the neighbouring ayahs
  const step = (by: 1 | -1): StudyTarget | null => {
    if (!at) return null;
    const next = at.word + by;
    if (next >= 0 && next < words.length) return { ayah: at.ayah, word: next };
    const v = verses[verseIndex + by];
    return v ? { ayah: v.id, word: by === 1 ? 0 : coreWords(v.text).length - 1 } : null;
  };
  const previous = step(-1);
  const next = step(1);

  const translit = useMemo(() => {
    const x = at && p.extras?.[at.ayah];
    if (!x || !at || x.tm?.[at.word * 2 + 1] === undefined) return '';
    const all = Array.from(runsToParts(x.tr, false).map((r) => r.text).join(''));
    return all.slice(x.tm[at.word * 2], x.tm[at.word * 2 + 1]).join('');
  }, [p.extras, at]);

  const title = view === 'root' ? 'Word family' : view === 'guide' ? 'Reading the letters' : `${p.surahName} ${surah}:${at?.ayah ?? ''}`;

  return (
    <Sheet open={target != null} onOpenChange={(o) => !o && p.onChange(null)}>
      <SheetPortal>
        <SheetOverlay className="bg-[hsl(259_68%_10%/0.5)]" />
        <SheetPrimitive.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement | null)?.focus(); }}
          onEscapeKeyDown={(e) => { if (view !== 'word') { e.preventDefault(); setView('word'); } }}
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[70dvh] max-w-xl flex-col rounded-t-[2rem] bg-background shadow-lg outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom data-[state=closed]:duration-200 data-[state=open]:duration-300 motion-reduce:animate-none"
        >
          <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" aria-hidden="true" />
          <header className="flex shrink-0 items-center gap-1 px-3 pt-1">
            {view !== 'word' ? (
              <button type="button" onClick={() => setView('word')} aria-label="Back to the word" className={cn('grid h-11 w-11 place-items-center rounded-full text-foreground', focusRing)}>
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <span className="w-2" />
            )}
            <div className="min-w-0 flex-1">
              <SheetPrimitive.Title className="truncate text-[1.1rem] font-semibold text-violet-deep">{title}</SheetPrimitive.Title>
              {view === 'word' && at && (
                <p className="text-[0.8rem] text-muted-foreground" aria-live="polite">Word {at.word + 1} of {words.length}</p>
              )}
            </div>
            <SheetPrimitive.Close aria-label="Close" className={cn('grid h-11 w-11 place-items-center rounded-full text-foreground', focusRing)}>
              <X className="h-5 w-5" aria-hidden="true" />
            </SheetPrimitive.Close>
          </header>

          <div key={`${view}:${at?.ayah}:${at?.word}`} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4 pt-2">
            {view === 'guide' ? (
              <LatinGuide />
            ) : view === 'root' && info?.root ? (
              <RootFamily root={info.root} onOpen={p.onOpenPlace} />
            ) : (
              <>
                <div role="tablist" aria-label="Word details" className="grid grid-cols-2 rounded-full bg-muted p-1">
                  {([['meaning', 'Meaning'], ['sound', 'Pronunciation']] as const).map(([id, label]) => (
                    <button
                      key={id}
                      id={`word-tab-${id}`}
                      type="button"
                      role="tab"
                      aria-selected={tab === id}
                      aria-controls="word-panel"
                      onClick={() => setTab(id)}
                      className={cn('h-10 rounded-full text-[0.92rem] font-medium', focusRing, tab === id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div id="word-panel" role="tabpanel" aria-labelledby={`word-tab-${tab}`} className="pt-4">
                  {failed ? (
                    <p className="py-10 text-center text-sm text-muted-foreground">This word’s details didn’t load. Close this and tap the word again.</p>
                  ) : !info || !core ? (
                    <div className="grid h-56 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading" /></div>
                  ) : (
                    <WordBody
                      key={`${at?.ayah}:${at?.word}`}
                      tab={tab}
                      text={core.text}
                      translit={translit}
                      info={info}
                      sound={
                        <SoundButton state={sound.state} onClick={toggleSound} />
                      }
                      soundFailed={sound.state === 'error'}
                      onRoot={() => setView('root')}
                      onGuide={() => setView('guide')}
                    />
                  )}
                  {at && (
                    <button
                      type="button"
                      onClick={() => { p.onChange(null); p.onPlayAyah(at.ayah); }}
                      className={cn('mt-3 flex h-12 w-full items-center gap-3 rounded-2xl px-1 text-left text-[0.95rem] font-medium text-foreground', focusRing)}
                    >
                      <CirclePlay className="h-5 w-5 text-lapis" aria-hidden="true" />
                      Play the recitation from ayah {at.ayah}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {view === 'word' && (
            <nav aria-label="Move between words" className="flex shrink-0 items-center justify-between border-t border-border px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5">
              <button type="button" disabled={!previous} onClick={() => previous && p.onChange(previous)} className={cn('inline-flex h-12 items-center gap-1 rounded-full pl-2 pr-4 text-[0.95rem] font-medium text-foreground disabled:opacity-40', focusRing)}>
                <ChevronLeft className="h-5 w-5" aria-hidden="true" /> Previous word
              </button>
              <button type="button" disabled={!next} onClick={() => next && p.onChange(next)} className={cn('inline-flex h-12 items-center gap-1 rounded-full pl-4 pr-2 text-[0.95rem] font-medium text-foreground disabled:opacity-40', focusRing)}>
                Next word <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </nav>
          )}
        </SheetPrimitive.Content>
      </SheetPortal>
    </Sheet>
  );
}

function SoundButton({ state, onClick }: { state: string; onClick: () => void }) {
  const busy = state === 'loading';
  const playing = state === 'playing';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={playing || busy ? 'Stop' : state === 'error' ? 'Try the sound again' : 'Hear this word'}
      className="kit-gradient grid h-14 w-14 shrink-0 place-items-center rounded-full active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 motion-reduce:active:scale-100"
    >
      {busy ? <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        : playing ? <Square className="h-5 w-5" fill="currentColor" aria-hidden="true" />
        : state === 'error' ? <RotateCcw className="h-6 w-6" aria-hidden="true" />
        : <Volume2 className="h-6 w-6" aria-hidden="true" />}
    </button>
  );
}

function Tags({ items }: { items: { label: string; cls: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t.label} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[0.8rem] font-medium text-foreground">
          <span className={cn('h-2 w-2 rounded-full bg-current', t.cls)} aria-hidden="true" />
          {t.label}
        </li>
      ))}
    </ul>
  );
}

interface BodyProps {
  tab: Tab;
  text: string;
  translit: string;
  info: StudyWord;
  sound: React.ReactNode;
  soundFailed: boolean;
  onRoot: () => void;
  onGuide: () => void;
}

function WordBody({ tab, text, translit, info, sound, soundFailed, onRoot, onGuide }: BodyProps) {
  const length = Array.from(text).length;
  const rules = useMemo(() => {
    const byId = new Map<number, { rule: TajweedRule; crosses: boolean }>();
    for (const r of info.rules) if (!byId.has(r.rule.id)) byId.set(r.rule.id, r);
    return [...byId.values()];
  }, [info]);
  const [open, setOpen] = useState<number | null>(rules.length === 1 ? rules[0].rule.id : null);

  const pieces = useMemo(() => {
    const cps = Array.from(text);
    const classes: (string | undefined)[] = new Array(length).fill(undefined);
    if (tab === 'meaning') {
      if (info.parts.every((x) => x.end > 0)) {
        let from = 0;
        for (const x of info.parts) { classes.fill(x.tag.cls, from, x.end); from = x.end; }
      }
    } else {
      // The rule being read about stands alone; otherwise show them all: letter quality first, then the shortest marks on top
      const list = open ? info.rules.filter((r) => r.rule.id === open) : [...info.rules].sort((a, b) => Number(b.rule.id >= 19) - Number(a.rule.id >= 19) || (b.end - b.start) - (a.end - a.start));
      for (const r of list) {
        // a mark such as the small alif is drawn with its letter, so colour the letter too
        let from = r.start;
        while (from > 0 && /\p{Mn}/u.test(cps[from])) from--;
        classes.fill(r.rule.cls, from, r.end);
      }
    }
    return colourPieces(text, classes);
  }, [tab, info, open, text, length]);

  return (
    <>
      {tab === 'meaning' && <Tags items={dedupe(info.parts.map((x) => x.tag))} />}
      {tab === 'sound' && rules.length > 0 && <Tags items={rules.map((r) => ({ label: r.rule.name, cls: r.rule.cls }))} />}

      <div className="flex items-center gap-4 py-4">
        <div className="min-w-0 flex-1">
          <p dir="rtl" lang="ar" className="quran-text break-words text-right !text-[2.6rem] !leading-[1.9]">
            {pieces.map((x, i) => <span key={i} className={x.cls}>{x.text}</span>)}
          </p>
        </div>
        {sound}
      </div>
      {tab === 'meaning' && <p className="text-[1.3rem] font-semibold leading-snug text-foreground">{info.meaning}</p>}
      {translit && <p className={cn('text-muted-foreground', tab === 'meaning' ? 'mt-0.5 text-[1rem]' : 'text-[1.15rem] font-medium')} lang="ar-Latn">{translit}</p>}
      {soundFailed && <p role="status" className="mt-2 text-[0.85rem] text-destructive">The sound didn’t load. Check your internet connection, then tap to try again.</p>}

      {tab === 'meaning' ? (
        <>
          {info.form && <p className="mt-1 text-[0.88rem] text-muted-foreground">{info.form}</p>}
          {(info.lemma || info.root) && (
            <dl className="mt-4 grid grid-cols-2 gap-2.5">
              {info.lemma && (
                <div className="rounded-2xl bg-muted px-4 py-2.5">
                  <dt className="text-[0.8rem] text-muted-foreground">Dictionary form</dt>
                  <dd dir="rtl" lang="ar" className="font-amiri text-[1.5rem] leading-normal text-foreground">{info.lemma}</dd>
                </div>
              )}
              {info.root && (
                <div className="rounded-2xl bg-muted px-4 py-2.5">
                  <dt className="text-[0.8rem] text-muted-foreground">Root letters</dt>
                  <dd dir="rtl" lang="ar" className="font-amiri text-[1.5rem] leading-normal text-foreground">{Array.from(info.root).join(' ')}</dd>
                </div>
              )}
            </dl>
          )}
          {info.root && <LinkRow onClick={onRoot}>Other words from this root</LinkRow>}
        </>
      ) : (
        <>
          {rules.length === 0 ? (
            <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">No special rule here. Read it clearly and naturally.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border rounded-2xl border border-border">
              {rules.map(({ rule, crosses }) => {
                const on = open === rule.id;
                return (
                  <li key={rule.id}>
                    <button
                      type="button"
                      aria-expanded={on}
                      onClick={() => setOpen(on ? null : rule.id)}
                      className={cn('flex min-h-[3.25rem] w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left', focusRing)}
                    >
                      <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full bg-current', rule.cls)} aria-hidden="true" />
                      <span className="min-w-0 flex-1 text-[0.95rem] font-medium text-foreground">
                        {rule.name}: <span className="font-normal">{rule.short}</span>
                      </span>
                      <ChevronDown className={cn('h-5 w-5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none', on && 'rotate-180')} aria-hidden="true" />
                    </button>
                    {on && (
                      <div className="px-4 pb-4 pl-[2.4rem]">
                        <p className="text-[0.92rem] leading-relaxed text-foreground">{rule.detail}</p>
                        {crosses && <p className="mt-1.5 text-[0.85rem] leading-relaxed text-muted-foreground">This happens when you read on to the next word, so you won’t hear it in the single-word sound.</p>}
                        <p className="mt-2.5 text-[0.85rem] text-muted-foreground">
                          Example: <span dir="rtl" lang="ar" className="mx-1 font-quran text-[1.35rem] text-foreground">{rule.example[0]}</span> {rule.example[1]}
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <LinkRow onClick={onGuide}>How to read the Latin letters</LinkRow>
        </>
      )}
    </>
  );
}

function dedupe<T extends { label: string }>(items: T[]): T[] {
  return items.filter((x, i) => items.findIndex((y) => y.label === x.label) === i);
}

function LinkRow({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cn('mt-3 flex h-12 w-full items-center justify-between rounded-2xl px-1 text-left text-[0.95rem] font-medium text-foreground', focusRing)}>
      {children}
      <ChevronRight className="h-5 w-5 text-lapis" aria-hidden="true" />
    </button>
  );
}

const PAGE = 20;
interface RootRow extends RootPlace { arabic: string; meaning: string }

function RootFamily({ root, onOpen }: { root: string; onOpen: (place: RootPlace) => void }) {
  const [places, setPlaces] = useState<RootPlace[] | null>(null);
  const [rows, setRows] = useState<RootRow[]>([]);
  const [limit, setLimit] = useState(PAGE);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    loadRootPlaces(root).then((x) => live && setPlaces(x)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [root]);

  useEffect(() => {
    if (!places) return;
    let live = true;
    Promise.all(
      places.slice(0, limit).map(async (x): Promise<RootRow> => {
        const [text, words] = await Promise.all([loadSurahExtras(x.surah), loadAyahWords(x.surah, x.ayah)]);
        return { ...x, arabic: coreWords(text[x.ayah].a)[x.word - 1]?.text ?? '', meaning: words[x.word - 1]?.meaning ?? '' };
      })
    ).then((r) => live && setRows(r)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [places, limit]);

  if (failed) return <p className="py-10 text-center text-sm text-muted-foreground">The word family didn’t load. Go back and try again.</p>;
  if (!places || !rows.length) return <div className="grid h-56 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading" /></div>;
  return (
    <>
      <div className="flex items-center justify-between gap-4 rounded-2xl bg-muted px-4 py-3">
        <p className="text-[0.92rem] text-foreground">
          {places.length === 1 ? 'This root appears once in the Quran.' : `Words from this root appear ${places.length.toLocaleString('en')} times in the Quran.`}
        </p>
        <span dir="rtl" lang="ar" className="shrink-0 font-amiri text-[1.6rem] leading-normal text-violet-deep">{Array.from(root).join(' ')}</span>
      </div>
      <ul className="mt-2 divide-y divide-border">
        {rows.map((x) => (
          <li key={`${x.surah}:${x.ayah}:${x.word}`}>
            <button type="button" onClick={() => onOpen(x)} className={cn('flex min-h-[4rem] w-full items-center gap-3 rounded-xl px-1 py-2 text-left', focusRing)}>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.95rem] font-medium text-foreground">{x.meaning}</span>
                <span className="block text-[0.8rem] text-muted-foreground">{getSurahMeta(x.surah)?.name} {x.surah}:{x.ayah}</span>
              </span>
              <span dir="rtl" lang="ar" className="font-quran text-[1.5rem] leading-loose text-foreground">{x.arabic}</span>
            </button>
          </li>
        ))}
      </ul>
      {places.length > limit && (
        <button type="button" onClick={() => setLimit(limit + PAGE)} className={cn('mt-3 h-12 w-full rounded-full border border-border text-[0.95rem] font-medium text-foreground', focusRing)}>
          Show more
        </button>
      )}
    </>
  );
}

const LATIN: [latin: string, arabic: string, how: string][] = [
  ['ā ī ū', 'ا ي و', 'Long vowels, held for two counts: “aa”, “ee”, “oo”.'],
  ['ʾ', 'ء', 'A short catch in the throat, like the break in “uh-oh”.'],
  ['ʿ', 'ع', 'Squeeze the middle of the throat while voicing. English has no such sound, so copy the reciter.'],
  ['ḥ', 'ح', 'A strong, breathy “h” from the middle of the throat.'],
  ['kh', 'خ', 'A scraping sound, like “ch” in the Scottish “loch”.'],
  ['gh', 'غ', 'Like a gentle gargle, similar to the French “r”.'],
  ['q', 'ق', 'A “k” made as far back in the mouth as you can.'],
  ['th', 'ث', '“th” as in “think”.'],
  ['dh', 'ذ', '“th” as in “this”.'],
  ['ṣ', 'ص', 'A heavy “s” with the back of the tongue raised.'],
  ['ḍ', 'ض', 'A heavy “d” made with the side of the tongue against the upper back teeth.'],
  ['ṭ', 'ط', 'A heavy “t” with no puff of air.'],
  ['ẓ', 'ظ', 'A heavy version of the “th” in “this”.'],
];

function LatinGuide() {
  return (
    <>
      <p className="text-[0.92rem] leading-relaxed text-muted-foreground">These are the letters that don’t sound the way they look in English. A teacher or a reciter is always the best guide.</p>
      <dl className="mt-2 divide-y divide-border">
        {LATIN.map(([latin, arabic, how]) => (
          <div key={latin} className="flex items-center gap-4 py-3">
            <dt className="flex w-[6.5rem] shrink-0 items-center justify-between text-[1.1rem] font-semibold text-violet-deep">
              <span className={cn((latin === 'ʾ' || latin === 'ʿ') && 'text-[2.2rem] leading-none')}>{latin}</span>
              <span dir="rtl" lang="ar" className="font-amiri text-[1.4rem] font-normal text-foreground">{arabic}</span>
            </dt>
            <dd className="text-[0.92rem] leading-relaxed text-foreground">{how}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
