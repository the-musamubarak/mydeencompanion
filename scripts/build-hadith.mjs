#!/usr/bin/env node
/**
 * Builds the topic-based Hadith library:
 *   public/hadith/index.json       topics and collections (names, counts)
 *   public/hadith/<topic>.json     hadith for that topic: { id, ar, en, who, col, n, book }
 *   public/hadith/essential-refs.json   exact references for the app's original hand-picked hadith, found by matching text
 *
 * Source: hadith-api by Fawaz Ahmed (https://github.com/fawazahmed0/hadith-api, edition files named eng-NAME and ara-NAME), which compiles
 * Sahih al-Bukhari, Sahih Muslim, the Forty Hadith of an-Nawawi and the Forty Hadith Qudsi. Only the compilation is public domain
 * (Unlicense); the English translations belong to their translators and publishers, so check permissions before publishing.
 *
 * Run: node scripts/build-hadith.mjs --src=<dir holding eng-bukhari.json, ara-bukhari.json, eng-muslim.json, ara-muslim.json,
 *                                            eng-nawawi.json, ara-nawawi.json, eng-qudsi.json, ara-qudsi.json>
 *
 * Selection is deliberately conservative: whole chapters of Bukhari and Muslim are mapped to topics, only self-contained hadith of
 * readable length are kept (no "same chain" cross-references), duplicates are removed, a hand-written list of well-known hadith
 * is always included first (each found by matching its wording, so its number comes from the data), and the rest is spread
 * evenly across the chapters. Nothing is graded here: Bukhari and Muslim are the two Sahih collections, and the Nawawi and
 * Qudsi sets are shown as the collections they are.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcArg = process.argv.find((a) => a.startsWith('--src='));
if (!srcArg) { console.error('usage: node scripts/build-hadith.mjs --src=<dir>'); process.exit(1); }
const SRC = srcArg.slice(6);
const load = (n) => JSON.parse(fs.readFileSync(path.join(SRC, n + '.json'), 'utf8').replace(/^\uFEFF/, ''));

const PER_TOPIC = 14;
const COLS = {
  bukhari: { name: 'Sahih al-Bukhari', base: 1_000_000 },
  muslim: { name: 'Sahih Muslim', base: 2_000_000 },
  nawawi: { name: "an-Nawawi's Forty Hadith", base: 3_000_000 },
  qudsi: { name: 'Forty Hadith Qudsi', base: 4_000_000 },
};

// ---- read editions -------------------------------------------------------------------------------------------
const clean = (t) => String(t ?? '').replace(/\s+/g, ' ').replace(/`/g, 'ʿ').trim(); // the source writes the letter ʿayn as a backtick
const all = {};
for (const [c, meta] of Object.entries(COLS)) {
  const en = load('eng-' + c), ar = load('ara-' + c);
  const arBy = new Map(ar.hadiths.map((h) => [h.hadithnumber, clean(h.text)]));
  const books = en.metadata.sections ?? {};
  all[c] = en.hadiths
    .map((h) => ({ c, n: h.hadithnumber, book: h.reference?.book ?? 0, bookName: clean(books[h.reference?.book] ?? ''), en: clean(h.text), ar: arBy.get(h.hadithnumber) ?? '' }))
    .filter((h) => h.en && h.ar);
  console.log(`${c}: ${all[c].length} usable hadith (English and Arabic present)`);
}

// ---- quality filter ------------------------------------------------------------------------------------------
const BAD = /(same|similar) (chain|narration|hadith|tradition)|through (another|different|this) (chain|source)|with this chain|chain of (narrators|transmitters)|\(see hadith|has been narrated (on the authority|by)|\bnarrators?\b.*\bnarrat|^(similarly|the same|another|this hadith|a similar|and in another)/i;
const selfContained = (h, max = 430) => h.en.length >= 85 && h.en.length <= max && !BAD.test(h.en);
const stripNarrator = (en) => {
  const m = en.match(/^Narrated ([^:]{2,70}):\s*/);
  return m ? { who: m[1].trim(), en: en.slice(m[0].length).trim() } : { who: '', en };
};
const key = (h) => stripNarrator(h.en).en.toLowerCase().replace(/[^a-z]/g, '').slice(0, 110);

// ---- topics ---------------------------------------------------------------------------------------------------
const B = (books, re) => ({ c: 'bukhari', books, re });
const M = (books, re) => ({ c: 'muslim', books, re });
const TOPICS = [
  { id: 'faith', name: 'Faith & Belief', ar: 'الإيمان', pools: [B([2]), M([1]), B([82]), M([46])] },
  { id: 'tawhid', name: 'Oneness of Allah', ar: 'التوحيد', pools: [B([97]), M([48], /\b(Allah|Lord)\b.*(mercy|names|hundred)/i)] },
  { id: 'quran', name: 'The Qur’an', ar: 'القرآن', pools: [B([66]), B([96])] },
  { id: 'knowledge', name: 'Knowledge', ar: 'العلم', pools: [B([3]), M([47])] },
  { id: 'purification', name: 'Purification', ar: 'الطهارة', pools: [B([4]), M([2])] },
  { id: 'prayer', name: 'Prayer', ar: 'الصلاة', pools: [B([8, 9, 10, 11, 19]), M([4, 5, 6, 7])] },
  { id: 'charity', name: 'Charity & Zakat', ar: 'الزكاة والصدقة', pools: [B([24]), M([12])] },
  { id: 'fasting', name: 'Fasting & Ramadan', ar: 'الصيام', pools: [B([30, 31, 32, 33]), M([13, 14])] },
  { id: 'hajj', name: 'Hajj & Umrah', ar: 'الحج والعمرة', pools: [B([25, 26, 29]), M([15])] },
  { id: 'manners', name: 'Good Manners & Character', ar: 'الأخلاق والآداب', pools: [B([78, 79]), M([38, 39, 45])] },
  { id: 'family', name: 'Parents & Family Ties', ar: 'بر الوالدين وصلة الرحم', pools: [B([78, 69], /\b(mother|father|parents|kith and kin|kinship|womb|relatives|orphan|children)\b/i), M([45], /\b(mother|father|parents|kinship|womb|relatives)\b/i)] },
  { id: 'marriage', name: 'Marriage', ar: 'النكاح', pools: [B([67]), M([16])] },
  { id: 'business', name: 'Business & Trade', ar: 'البيوع والمعاملات', pools: [B([34, 43, 51]), M([21, 22])] },
  { id: 'food', name: 'Food & Drink', ar: 'الطعام والشراب', pools: [B([70, 74]), M([36])] },
  { id: 'clothing', name: 'Clothing & Appearance', ar: 'اللباس والزينة', pools: [B([77]), M([37])] },
  { id: 'sickness', name: 'Sickness & Healing', ar: 'المرض والطب', pools: [B([75, 76])] },
  { id: 'death', name: 'Death & Funerals', ar: 'الجنائز', pools: [B([23]), M([11])] },
  { id: 'afterlife', name: 'Paradise, Hell & Judgment', ar: 'الجنة والنار والآخرة', pools: [M([52, 53]), B([81], /\b(Paradise|Hell|Fire|Day of Resurrection|Judgment|Hereafter)\b/i)] },
  { id: 'heart', name: 'Softening the Heart', ar: 'الرقائق والزهد', pools: [B([81]), M([55, 49])] },
  { id: 'dua', name: 'Remembrance & Supplication', ar: 'الذكر والدعاء', pools: [B([80]), M([48])] },
  { id: 'repentance', name: 'Repentance & Forgiveness', ar: 'التوبة والاستغفار', pools: [M([50]), B([80], /\b(forgive|forgiveness|repent|repentance)\b/i)] },
  { id: 'justice', name: 'Justice & Oppression', ar: 'العدل والمظالم', pools: [B([46, 53]), M([33], /\b(justice|just ruler|oppress|unjust)\b/i)] },
  { id: 'trials', name: 'Trials & The Last Days', ar: 'الفتن', pools: [B([92]), M([54])] },
];

// Well-known hadith, always included first. Each is found by wording; `expect` pins the reference I am sure of so that
// the numbering used by the dataset is checked against the standard numbering on every build.
const FAMOUS = [
  ['faith', 'bukhari', /deeds depends upon the intentions/i, 'bukhari:1'],
  ['faith', 'bukhari', /wishes for his \(Muslim\) brother what he likes for himself/i, 'bukhari:13'],
  ['faith', 'bukhari', /Islam is (founded|based|built) (up)?on (\(the following\) )?five/i],
  ['faith', 'muslim', /religion is (sincerity|Nasiha|sincere)/i],
  ['faith', 'bukhari', /(morsel|piece|lump) of flesh.*(sound|good).*whole body/is],
  ['faith', 'bukhari', /Muslim is the one who avoids harming Muslims with his tongue and hands/i, 'bukhari:10'],
  ['faith', 'bukhari', /signs of a hypocrite are three/i, 'bukhari:33'],
  ['manners', 'bukhari', /(strong|brave) (man )?is not the one who/i],
  ['manners', 'bukhari', /talk (what is )?good or (keep|remain) (quiet|silent)/i],
  ['manners', 'bukhari', /Facilitate things to people/i],
  ['manners', 'bukhari', /Beware of suspicion/i],
  ['manners', 'bukhari', /Truthfulness leads to (righteousness|Al-Birr)/i],
  ['manners', 'bukhari', /all that is good is a Sadaqa/i],
  ['family', 'bukhari', /Your mother.*Your mother.*Your mother.*Your father/s],
  ['family', 'bukhari', /(sustenance|provision).*(kith and kin|ties of kinship|womb relations)/i],
  ['knowledge', 'bukhari', /(comprehend|understand) the (religion|Deen)/i],
    ['knowledge', 'muslim', /When a (man|person) dies.*(three|Sadaqah)/i],
  ['quran', 'bukhari', /best among you.*learn(s)? the Qur.?an and teach/is, 'bukhari:5027'],
  ['charity', 'bukhari', /(Save|Protect) yourselves? from (the )?Hell.?fire/i],
  ['charity', 'bukhari', /upper hand is better than the lower hand/i],
  ['charity', 'muslim', /(Wealth|Charity) (never )?(does not )?(decreases?|diminish)/i],
  ['fasting', 'bukhari', /Fasting is a (shield|protection)/i],
  ['fasting', 'bukhari', /(fasts|observes (fasts|fasting)).*Ramadan.*(faith|Faith)/is],
  ['prayer', 'bukhari', /river (flowing )?(at|in front of) the door/i],
  ['prayer', 'bukhari', /buil(d|ds|t) a mosque/i],
  ['dua', 'bukhari', /Two (words|expressions).*(light|easy) (on|for) the tongue/is],
  ['dua', 'bukhari', /(living|alive) and the dead/i],
  ['repentance', 'bukhari', /superior (way|manner|form) of (asking|seeking) (for )?forgiveness/i],
  ['heart', 'bukhari', /Be in this world as if you were a (stranger|traveler)/i],
  ['heart', 'bukhari', /two blessings that many people are deceived/i],
  ['heart', 'bukhari', /Wealth is not in having many possessions/i],
  ['heart', 'muslim', /does not look (at|to) your (appearance|bodies|forms|outward)/i],
  ['marriage', 'bukhari', /(Whoever|Those) (among you )?(can|is able to|are able to) (marry|afford marriage)/i],
  ['marriage', 'bukhari', /woman is (married|taken in marriage) for (four|4)/i],
  ['business', 'bukhari', /lenient in his (buying|selling)/i],
  ['food', 'bukhari', /eat with your right hand/i],
  ['food', 'bukhari', /(one|a single) intestine/i],
  ['justice', 'bukhari', /(oppression|injustice) (will|would) be (a )?(darkness|darknesses)/i],
  ['justice', 'bukhari', /Help your brother.*(oppressor|oppressed)/is],
  ['sickness', 'bukhari', /no disease.*(cure|treatment|remedy)/i],
  ['sickness', 'bukhari', /(fatigue|hurt|sorrow|worry).*(expiates|expiate)/is],
  ['clothing', 'bukhari', /drags his (garment|clothes|Izar).*(arrogance|pride|conceit)/i],
  ['afterlife', 'bukhari', /(no eye|what no eye).*(seen).*(no ear)/is],
  ['afterlife', 'bukhari', /(Allah will give shade, to seven|Seven people will be shaded)/i],
  ['afterlife', 'muslim', /(Hell|Fire) is (surrounded|encircled)|Paradise is (surrounded|encircled)/i],
];

// ---- build ----------------------------------------------------------------------------------------------------
const seen = new Set();
const ref = (h) => `${h.c}:${h.n}`;
// Bukhari's numbering is the standard one (checked above). This dataset's Sahih Muslim numbers do NOT match the standard
// numbering, so Muslim is cited by book only rather than with a number that could mislead.
const cite = (c, n, book) =>
  c === 'bukhari' ? `Sahih al-Bukhari ${n}`
  : c === 'muslim' ? `Sahih Muslim${book ? ', ' + book.replace(/^The Book (of|on|Concerning|Pertaining to) (the )?/i, 'Book of ') : ''}`
  : c === 'nawawi' ? `an-Nawawi’s Forty, Hadith ${n}`
  : `Hadith Qudsi ${n}`;
const record = (h, extra = {}) => {
  const { who, en } = h.c === 'bukhari' ? stripNarrator(h.en) : { who: '', en: h.en };
  return { id: COLS[h.c].base + h.n, ar: h.ar, en, who, col: h.c, ref: cite(h.c, h.n, h.bookName), book: h.bookName, ...extra };
};
const log = { famousFound: 0, famousMissing: [], numberingOk: 0, numberingBad: [] };
const topics = [];
// Pass 1: the well-known hadith of every topic, so no chapter sweep can claim them first.
const famousPicked = new Map(TOPICS.map((t) => [t.id, []]));
for (const [topic, c, re, expect] of FAMOUS) {
  const hit = all[c].find((h) => h.en.length <= 900 && re.test(h.en) && !seen.has(key(h)));
  if (!hit) { log.famousMissing.push(`${topic}: ${re}`); continue; }
  if (expect) { if (ref(hit) === expect) log.numberingOk++; else log.numberingBad.push(`${expect} expected, found ${ref(hit)}`); }
  seen.add(key(hit)); famousPicked.get(topic).push(record(hit, { featured: true })); log.famousFound++;
}
// Pass 2: fill each topic from its chapters, spread evenly, alternating between the Bukhari and Muslim pools.
for (const t of TOPICS) {
  const picked = [...famousPicked.get(t.id)];
  const pools = t.pools.map((p) => all[p.c].filter((h) => p.books.includes(h.book) && selfContained(h) && (!p.re || p.re.test(h.en)) && !seen.has(key(h))));
  const room = PER_TOPIC - picked.length;
  const lanes = pools.filter((p) => p.length);
  for (let i = 0; i < room && lanes.length; i++) {
    const lane = lanes[i % lanes.length];
    const want = Math.ceil(room / lanes.length);
    const step = Math.max(1, Math.floor(lane.length / want));
    for (let j = 0; j < lane.length; j++) {
      const h = lane[(j * step + Math.floor(i / lanes.length)) % lane.length];
      if (seen.has(key(h))) continue;
      seen.add(key(h)); picked.push(record(h)); break;
    }
  }
  topics.push({ ...t, items: picked });
}

// whole collections
const collections = [];
for (const c of ['nawawi', 'qudsi']) {
  const items = all[c].map((h) => record(h, {}));
  collections.push({ id: c, name: COLS[c].name, ar: c === 'nawawi' ? 'الأربعون النووية' : 'الأربعون القدسية', items });
}

// ---- write ----------------------------------------------------------------------------------------------------
const out = path.join(ROOT, 'public/hadith');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const index = { topics: [], collections: [] };
for (const t of topics) {
  fs.writeFileSync(path.join(out, t.id + '.json'), JSON.stringify(t.items));
  index.topics.push({ id: t.id, name: t.name, ar: t.ar, count: t.items.length });
}
for (const c of collections) {
  fs.writeFileSync(path.join(out, c.id + '.json'), JSON.stringify(c.items));
  index.collections.push({ id: c.id, name: c.name, ar: c.ar, count: c.items.length });
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index));
fs.writeFileSync(path.join(out, 'ATTRIBUTION.txt'),
`Hadith text compiled by hadith-api (Fawaz Ahmed), https://github.com/fawazahmed0/hadith-api (compilation: Unlicense).
Collections: Sahih al-Bukhari, Sahih Muslim, an-Nawawi's Forty Hadith, Forty Hadith Qudsi (Arabic and English).
English translations remain the property of their translators and publishers. Confirm permission before commercial release.
Sahih al-Bukhari numbers follow the standard numbering. Sahih Muslim is cited by book only: this dataset's Muslim numbers do not
match the standard numbering.
`);

// ---- exact references for the app's original hand-picked hadith ----------------------------------------------
const norm = (s) => s.replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A]/g, '');
const legacy = fs.readFileSync(path.join(ROOT, 'src/data/hadithData.ts'), 'utf8');
const pairs = [...legacy.matchAll(/id:\s*(\d+),\s*arabic:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)].map((m) => [Number(m[1]), m[2] ?? m[3]]);
const index2 = {};
for (const c of Object.keys(COLS)) index2[c] = all[c].map((h) => [h, norm(h.ar)]);
const refs = {};
for (const [id, arabic] of pairs) {
  const needle = norm(arabic);
  if (needle.length < 12) continue;
  const found = [];
  for (const c of ['bukhari', 'muslim', 'nawawi', 'qudsi']) {
    const hit = index2[c].find(([, text]) => text.includes(needle));
    if (hit) found.push({ col: c, ref: cite(c, hit[0].n, hit[0].bookName) });
  }
  if (found.length) refs[id] = found;
}
fs.writeFileSync(path.join(out, 'essential-refs.json'), JSON.stringify(refs));

console.log('topics:', topics.map((t) => `${t.id}=${t.items.length}`).join(' '));
console.log(`famous found ${log.famousFound}/${FAMOUS.length}; missing: ${log.famousMissing.join(' || ') || 'none'}`);
console.log(`numbering check: ${log.numberingOk} ok, ${log.numberingBad.length} bad ${log.numberingBad.join('; ')}`);
console.log(`original hand-picked hadith: ${pairs.length}, exact references found for ${Object.keys(refs).length}`);
const size = fs.readdirSync(out).reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0);
console.log(`total ${(size / 1024).toFixed(0)} KB, hadith ${topics.reduce((n, t) => n + t.items.length, 0)} in topics + ${collections.reduce((n, c) => n + c.items.length, 0)} in collections`);
