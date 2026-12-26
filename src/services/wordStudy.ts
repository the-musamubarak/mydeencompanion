/**
 * Word-by-word study: meaning, grammar, root and tajweed of every Quran word, bundled per surah by
 * scripts/build-word-data.mjs so it works offline. Only the word recordings are streamed.
 */
const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DE\u06E9]/g;

/** One word as stored: [meaning, parts, lemma, root, form, rules, audio?]. See the build script for the encoding. */
type RawWord = [string, number[], string, string, string, number[], number?];
type RawSurah = Record<string, RawWord[]>;

export interface StudyWord {
  meaning: string;
  /** Grammar parts in reading order; `end` is a code-point offset in the word (0 when the word can't be split). */
  parts: { tag: WordTag; end: number }[];
  lemma: string;
  root: string;
  /** Plain-English form, e.g. "Past tense, he". */
  form: string;
  rules: { rule: TajweedRule; start: number; end: number; crosses: boolean }[];
  /** Number of this word's recording. */
  audio: number;
}

export type WordTag = { label: string; cls: string };
const tag = (label: string, cls: string): WordTag => ({ label, cls });
/** Same order as TAG_ORDER in the build script. */
const TAGS: WordTag[] = [
  tag('Noun', 'wp-noun'), tag('Name', 'wp-noun'), tag('Adjective', 'wp-noun'), tag('Verb', 'wp-verb'), tag('Pronoun', 'wp-pronoun'),
  tag('Pointing word', 'wp-pronoun'), tag('Relative pronoun', 'wp-pronoun'), tag('Preposition', 'wp-prep'), tag('Linking word', 'wp-other'),
  tag('“The”', 'wp-other'), tag('Negative', 'wp-prep'), tag('Question word', 'wp-prep'), tag('Condition', 'wp-prep'), tag('Emphasis', 'wp-prep'),
  tag('Particle', 'wp-other'), tag('Opening letters', 'wp-noun'), tag('Time or place word', 'wp-noun'),
];

export interface TajweedRule {
  id: number;
  name: string;
  /** What to do, in a few words. */
  short: string;
  detail: string;
  cls: string;
  example: [arabic: string, latin: string];
}
const rule = (id: number, cls: string, name: string, short: string, detail: string, example: [string, string]): TajweedRule =>
  ({ id, cls, name, short, detail, example });

/** Hafs from ʿAsim. Codes match the build script. */
export const TAJWEED_RULES: Record<number, TajweedRule> = Object.fromEntries(
  [
    rule(1, 'tj-madd', 'Natural madd', 'stretch 2 counts', 'Hold the long vowel for two counts, about the time it takes to open two fingers one after the other.', ['قَالَ', 'qāla']),
    rule(2, 'tj-madd', 'Small alif', 'stretch 2 counts', 'The small alif above the letter is read as a full long “ā”. Hold it for two counts.', ['ذَٰلِكَ', 'dhālika']),
    rule(3, 'tj-madd', 'Joined madd', 'stretch 4 to 5 counts', 'A long vowel is followed by a hamza in the same word, so it is held longer: four or five counts.', ['جَآءَ', 'jāʾa']),
    rule(4, 'tj-madd', 'Separate madd', 'stretch 4 to 5 counts', 'A long vowel is followed by a hamza at the start of what comes next. Hold it for four or five counts when you read on. If you stop on the long vowel, hold it for two.', ['بِمَآ أُنزِلَ', 'bimā ʾunzila']),
    rule(5, 'tj-madd', 'Necessary madd', 'stretch 6 counts', 'The long vowel is followed by a letter that is doubled or has no vowel. It is always held for six counts, the longest stretch.', ['ٱلضَّآلِّينَ', 'aḍ-ḍāllīn']),
    rule(6, 'tj-madd', 'Opening letters', 'say each letter’s name', 'These letters are read by their names, not joined into a word. Letters marked with a wavy line are held longer. Listen, then copy the reciter.', ['الٓمٓ', 'alif-lām-mīm']),
    rule(7, 'tj-madd', 'Stopping on “an”', '“an” becomes “ā” if you stop', 'When you read on, say “an”. When you stop on this word, drop the “n” and hold “ā” for two counts.', ['عَلِيمًا', 'ʿalīmā']),
    rule(8, 'tj-madd', 'Linking madd', 'stretch 2 counts', 'The small waw or yā after “his / him” is read as a long “ū” or “ī” for two counts when you read on. If you stop, the “h” is read with no vowel.', ['لَهُۥ', 'lahū']),
    rule(9, 'tj-madd', 'Long linking madd', 'stretch 4 to 5 counts', 'The next word starts with a hamza, so the “ū” or “ī” is held for four or five counts when you read on. If you stop, the “h” is read with no vowel.', ['لَهُۥٓ أَن', 'lahū ʾan']),
    rule(10, 'tj-ghunnah', 'Ghunnah', 'hum through the nose, 2 counts', 'This noon or meem is doubled. Hold the humming sound in the nose for two counts.', ['إِنَّ', 'ʾinna']),
    rule(11, 'tj-ghunnah', 'Ikhfa', 'hide the “n”, hum 2 counts', 'Don’t say a clear “n”. Keep the tongue off the roof of the mouth, get ready for the next letter, and hum through the nose for two counts.', ['أَنتَ', 'ʾanta']),
    rule(12, 'tj-ghunnah', 'Ikhfa of meem', 'soft “m”, hum 2 counts', 'The meem meets a bā. Bring the lips together lightly and hum for two counts before the “b”.', ['تَرْمِيهِم بِحِجَارَةٍ', 'tarmīhim biḥijārah']),
    rule(13, 'tj-idgham', 'Idgham with ghunnah', 'merge and hum 2 counts', 'The “n” sound is not read on its own. It merges into the first letter of the next word with a hum of two counts.', ['مَن يَعْمَلْ', 'may-yaʿmal']),
    rule(14, 'tj-idgham', 'Idgham without ghunnah', 'merge, no hum', 'The “n” sound disappears completely into the lām or rā that starts the next word, with no humming.', ['مِن رَّبِّهِمْ', 'mir-rabbihim']),
    rule(15, 'tj-idgham', 'Idgham of meem', 'merge and hum 2 counts', 'This meem merges into the meem that starts the next word. Read them as one doubled “m” with a hum of two counts.', ['لَهُم مَّا', 'lahum-mā']),
    rule(16, 'tj-iqlab', 'Iqlab', '“n” becomes “m”', 'Before a bā, the “n” sound changes into a light “m”. Hum for two counts.', ['مِنۢ بَعْدِ', 'mim baʿdi']),
    rule(17, 'tj-qalqalah', 'Qalqalah', 'a light bounce', 'The letter has no vowel. Release it with a small echo, without adding a vowel after it.', ['يَجْعَلُ', 'yajʿalu']),
    rule(18, 'tj-qalqalah', 'Strong qalqalah', 'bounce when you stop', 'When you stop on this last letter, release it with a clear echo. When you read on, it keeps its vowel and does not bounce.', ['ٱلْفَلَقِ', 'al-falaq']),
    rule(19, 'tj-heavy', 'Heavy letter', 'full mouth, deep sound', 'Raise the back of the tongue so the sound is deep and fills the mouth.', ['صِرَٰطَ', 'ṣirāṭa']),
    rule(20, 'tj-heavy', 'Heavy rā', 'full, deep “r”', 'This rā is read heavy: raise the back of the tongue for a full, deep “r”.', ['رَبِّ', 'rabbi']),
    rule(21, 'tj-clear', 'Light rā', 'thin, light “r”', 'This rā is read light: keep the tongue low so the “r” stays thin.', ['رِجَالٌ', 'rijālun']),
    rule(22, 'tj-silent', 'Joining alif', 'skip it when you read on', 'This alif is only sounded if you start reading from this word. Coming from the word before, skip it.', ['ٱلْحَمْدُ', 'al-ḥamdu']),
    rule(23, 'tj-silent', 'Silent lām', 'go straight to the next letter', 'The “l” of “al-” is not read. Go straight to the next letter and double it.', ['ٱلشَّمْسُ', 'ash-shamsu']),
    rule(24, 'tj-clear', 'Clear “n”', 'say it plainly, no hum', 'A throat letter follows, so say the “n” clearly and don’t stretch it.', ['أَنْعَمْتَ', 'ʾanʿamta']),
    rule(25, 'tj-idgham', 'Merging letters', 'read as one doubled letter', 'Two letters that are the same, or made in nearly the same place, meet. The first merges into the second.', ['قَد تَّبَيَّنَ', 'qat-tabayyana']),
  ].map((r) => [r.id, r])
);

const PERSON: Record<string, string> = {
  '3MS': 'he or it', '3FS': 'she or it', '3MP': 'they', '3FP': 'they (women)', '3D': 'those two', '3MD': 'those two', '3FD': 'those two (women)',
  '2MS': 'you', '2FS': 'you (woman)', '2MP': 'you all', '2FP': 'you all (women)', '2D': 'you two', '2MD': 'you two', '2FD': 'you two (women)',
  '1S': 'I', '1P': 'we',
};
const NUMBER: Record<string, string> = {
  M: 'Masculine', F: 'Feminine', MS: 'Masculine, one', FS: 'Feminine, one', MD: 'Masculine, two', FD: 'Feminine, two', D: 'Two', MP: 'Masculine, plural', FP: 'Feminine, plural',
};
export function describeForm(form: string): string {
  const bits = form.split('.');
  const who = bits.map((b) => PERSON[b]).find(Boolean);
  const tense = bits.includes('PERF') ? 'Past tense' : bits.includes('IMPF') ? 'Present or future form' : bits.includes('IMPV') ? 'Command' : '';
  if (tense) return `${tense}${bits.includes('PASS') ? ', passive' : ''}${who ? `, “${who}”` : ''}`;
  if (who) return `“${who[0].toUpperCase()}${who.slice(1)}”`;
  return NUMBER[bits[0]] ?? '';
}

// ---------- loading ----------
const loaders = import.meta.glob(['../data/words/*.json', '!../data/words/roots.json'], { import: 'default' }) as Record<string, () => Promise<RawSurah>>;
const cache = new Map<number, Promise<RawSurah>>();

function loadRaw(surah: number): Promise<RawSurah> {
  let hit = cache.get(surah);
  if (!hit) {
    const load = loaders[`../data/words/${String(surah).padStart(3, '0')}.json`];
    hit = load ? load() : Promise.reject(new Error(`No word data for surah ${surah}`));
    hit.catch(() => cache.delete(surah)); // allow a retry
    cache.set(surah, hit);
  }
  return hit;
}

function decode(raw: RawWord, index: number): StudyWord {
  const [meaning, p, lemma, root, form, r, audio] = raw;
  const parts: StudyWord['parts'] = [];
  for (let i = 0; i < p.length; i += 2) parts.push({ tag: TAGS[p[i]], end: p[i + 1] });
  const rules: StudyWord['rules'] = [];
  for (let i = 0; i < r.length; i += 3) {
    const crosses = r[i] >= 100;
    rules.push({ rule: TAJWEED_RULES[r[i] % 100], start: r[i + 1], end: r[i + 2], crosses });
  }
  return { meaning, parts, lemma, root, form: describeForm(form), rules, audio: audio ?? index + 1 };
}

/** The words of one ayah, in the same order as the words on screen. */
export async function loadAyahWords(surah: number, ayah: number): Promise<StudyWord[]> {
  return ((await loadRaw(surah))[ayah] ?? []).map(decode);
}

export interface RootPlace { surah: number; ayah: number; word: number }
const rootsLoader = Object.values(import.meta.glob('../data/words/roots.json', { import: 'default' }))[0] as () => Promise<Record<string, number[]>>;
let roots: Promise<Record<string, number[]>> | null = null;
/** Everywhere in the Quran a root appears, in order. */
export async function loadRootPlaces(root: string): Promise<RootPlace[]> {
  roots ??= rootsLoader();
  roots.catch(() => { roots = null; });
  return ((await roots)[root] ?? []).map((n) => ({ surah: Math.floor(n / 1e6), ayah: Math.floor(n / 1e3) % 1000, word: n % 1000 }));
}

// ---------- text ----------
export interface CoreWord { text: string; start: number; end: number }
/** The spoken words of an ayah. Pause marks and the ۞ sign are not words. Offsets are code points. */
export function coreWords(text: string): CoreWord[] {
  const out: CoreWord[] = [];
  let pos = 0;
  for (const chunk of text.split(/(\s+)/)) {
    const len = Array.from(chunk).length;
    if (chunk.trim() && chunk.replace(MARKS, '')) out.push({ text: chunk, start: pos, end: pos + len });
    pos += len;
  }
  return out;
}

/** Which word a caret offset (code points into the ayah) belongs to. */
export function wordAtOffset(words: CoreWord[], offset: number): number {
  let hit = 0;
  words.forEach((w, i) => { if (w.start <= offset) hit = i; });
  return hit;
}

/** The word under a tap. `container` must hold the ayah's text, starting at its first letter. */
export function wordIndexAtPoint(container: HTMLElement, text: string, x: number, y: number): number | null {
  const doc = document as Document & {
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
  };
  let node: Node | undefined;
  let offset = 0;
  if (doc.caretRangeFromPoint) {
    const r = doc.caretRangeFromPoint(x, y);
    node = r?.startContainer; offset = r?.startOffset ?? 0;
  } else if (doc.caretPositionFromPoint) {
    const p = doc.caretPositionFromPoint(x, y);
    node = p?.offsetNode; offset = p?.offset ?? 0;
  }
  if (!node || !container.contains(node)) return null;
  const before = document.createRange();
  before.setStart(container, 0);
  before.setEnd(node, offset);
  return wordAtOffset(coreWords(text), Array.from(before.toString()).length);
}

const pad = (n: number) => String(n).padStart(3, '0');
/** Recording of a single word (Quran.com word-by-word audio, streamed). */
export const wordAudioUrl = (surah: number, ayah: number, word: number) =>
  `https://audio.qurancdn.com/wbw/${pad(surah)}_${pad(ayah)}_${pad(word)}.mp3`;
