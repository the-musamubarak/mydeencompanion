#!/usr/bin/env node
/**
 * Builds the offline per-surah reader data in src/data/quran/NNN.json:
 *   a   Arabic text (Tanzil Uthmani, unmodified)
 *   en  English translation (Pickthall, public domain)
 *   tw  timing hints [codePointIndex, extraCounts]: madd and nasal elongation, used by the follow-along highlight
 *   tj  tajweed colour spans over the Arabic text (code-point offsets)
 *   tr  transliteration with long vowels (ā ī ū), as [text, tajweedGroup, text, tajweedGroup, ...]
 *   tm  where each Arabic word falls in the transliteration: [start0, end0, start1, end1, ...] in code points of the
 *       joined `tr` text, one pair per Arabic word. Lets the reader light the exact Latin letters for the word being
 *       recited, instead of guessing from word counts (the two texts do not have the same number of words).
 *
 * Run:  node scripts/build-quran-data.mjs [--report=path/to/independent-transliteration.json]
 * Inputs and licences are listed in scripts/source/README.md and DATA_SOURCES.md.
 *
 * Tajweed group codes: 1 madd, 2 ghunnah/ikhfa, 3 idgham, 4 iqlab, 5 qalqalah, 6 silent letter.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

// ---------- inputs ----------
const T = readJson('scripts/source/tanzil-uthmani.json'); // displayed Arabic text: Tanzil Uthmani, CC BY 3.0, verbatim
const EN = readJson('scripts/source/en-pickthall.json'); // English: Pickthall (1930), public domain
const edition = readJson('scripts/source/quranws-uthmani-hafs.json'); // text the tajweed annotations were measured on
const annotations = readJson('scripts/source/quranws-annotations.json');
const reportArg = process.argv.find((a) => a.startsWith('--report='));
// Optional dev-only cross-check against any independent plain transliteration file (never shipped)
const crossCheck = reportArg ? readJson(reportArg.slice('--report='.length)) : null;
const REPORT = !!crossCheck;
const Q = edition.ayahs; // key -> annotation-edition text

// This copy of the Tanzil text carries the Bismillah at the start of each surah's first verse (it is a separate line in
// Tanzil's own layout). It is not part of the verse, so remove it everywhere except 1:1 (where it is verse 1) and 9.
// Matching is on base letters because two copies (95 and 97) carry a stray shadda on its first letter.
const lettersOf = (x) => x.replace(/\p{Mn}/gu, '');
const BISMILLAH_WORDS = T['1:1'].split(' ');
let stripped = 0;
for (let n = 2; n <= 114; n++) {
  const key = `${n}:1`;
  const words = T[key].split(' ');
  if (n !== 9 && lettersOf(words.slice(0, 4).join(' ')) === lettersOf(BISMILLAH_WORDS.join(' '))) {
    T[key] = words.slice(4).join(' ');
    stripped++;
  }
}
if (stripped !== 112) throw new Error(`expected to strip the Bismillah from 112 surahs, did ${stripped}`);

// Independent sanity check: after ignoring spacing and legitimate spelling conventions (hamza seats, final ya/alif maqsura,
// alif forms), the letters of every verse must match the annotation edition's text.
{
  const skeleton = (x) => lettersOf(x).replace(/[\u0640\s\u0627\u0671\u0622]/g, '').replace(/[\u0623\u0625\u0624\u0626]/g, '\u0621').replace(/\u0649/g, '\u064A');
  const bad = Object.keys(T).filter((k) => skeleton(T[k]) !== skeleton(Q[k] ?? ''));
  console.log(`letter check vs annotation edition: ${Object.keys(T).length - bad.length}/${Object.keys(T).length} verses match`);
  if (bad.length) console.log('  differing verses:', bad.slice(0, 40).join(' '), bad.length > 40 ? `... (+${bad.length - 40})` : '');
}

const SURAHS = [];
for (const key of Object.keys(T)) {
  const [s, a] = key.split(':').map(Number);
  (SURAHS[s - 1] ??= { id: s, verses: [] }).verses.push({ id: a, text: T[key] });
}
for (const c of SURAHS) c.verses.sort((x, y) => x.id - y.id);

// ---------- tajweed ----------
function ruleGroup(rule) {
  const name = rule.split('.')[0];
  if (name.startsWith('madd-')) return 1;
  if (name.startsWith('idgham-') || name.startsWith('mutamathilain-idgham') || name.startsWith('mutajanisain-idgham')) return 3;
  if (name.startsWith('ikhfa-') || name.startsWith('mutajanisain-ikhfa') || name === 'noon-mushaddadah' || name === 'meem-mushaddadah') return 2;
  if (name.startsWith('iqlab-')) return 4;
  if (name.startsWith('qalqalah-')) return 5;
  return 0; // izhar, tafkheem, raa, leen, seven-alefs: not coloured
}
const PAINT_ORDER = [6, 5, 4, 2, 3, 1]; // later wins

// How much longer a recited letter lasts than a plain short syllable, in "counts" (one count = one short vowel).
// Used only to time the follow-along highlight: a 6-count madd takes far longer than its single letter suggests.
function timingExtra(rule) {
  const name = rule.split('.')[0];
  if (name.startsWith('madd-lazim')) return 5;                       // 6 counts
  if (name === 'madd-munfasil' || name === 'madd-muttasil') return 3.5; // 4-5 counts
  if (name.startsWith('madd-')) return 1;                            // natural, substitute, compensatory, silah: 2 counts
  if (name.endsWith('mushaddadah')) return 1;                        // ghunnah on a doubled noon or meem
  if (name.startsWith('ikhfa-') || name.includes('ghunnah')) return 0.5;
  return 0;
}
const MARK = /\p{Mn}/u;
const baseLetters = (cps) => cps.filter((c) => !MARK.test(c)).join('');

function lcsMap(a, b) {
  const n = a.length, m = b.length, map = new Array(n).fill(-1);
  let p = 0; while (p < n && p < m && a[p] === b[p]) p++;
  let s = 0; while (s < n - p && s < m - p && a[n - 1 - s] === b[m - 1 - s]) s++;
  for (let i = 0; i < p; i++) map[i] = i;
  for (let i = 0; i < s; i++) map[n - 1 - i] = m - 1 - i;
  const an = n - p - s, bm = m - p - s;
  if (an > 0 && bm > 0) {
    const dp = Array.from({ length: an + 1 }, () => new Uint16Array(bm + 1));
    for (let i = an - 1; i >= 0; i--) for (let j = bm - 1; j >= 0; j--)
      dp[i][j] = a[p + i] === b[p + j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    let i = 0, j = 0;
    while (i < an && j < bm) {
      if (a[p + i] === b[p + j]) { map[p + i] = p + j; i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
    }
  }
  return map;
}

const stats = { verses: 0, identical: 0, aligned: 0, spansIn: 0, spansKept: 0, spansRejected: 0, byGroup: {} };

function tajweedSpans(key, tcp) {
  const qcp = Array.from(Q[key] ?? '');
  const raw = (annotations.spans[key] ?? []).map(([s, e, r]) => [s, e, ruleGroup(annotations.ruleIds[r]), timingExtra(annotations.ruleIds[r])]).filter((x) => x[2] > 0);
  const identical = qcp.length === tcp.length && qcp.every((c, i) => c === tcp[i]);
  stats.verses++; identical ? stats.identical++ : stats.aligned++;
  const map = identical ? null : lcsMap(qcp, tcp);
  const kept = [];
  const timing = new Map(); // code-point index -> extra counts
  for (const [s, e, g, extra] of raw) {
    stats.spansIn++;
    let ts = s, te = e;
    if (map) {
      let first = -1, last = -1;
      for (let i = s; i < e; i++) if (map[i] >= 0) { if (first < 0) first = map[i]; last = map[i]; }
      if (first < 0) { stats.spansRejected++; continue; }
      ts = first; te = last + 1;
      const qs = qcp.slice(s, e), tsx = tcp.slice(ts, te);
      const same = qs.join('') === tsx.join('');
      const lettersSame = baseLetters(qs).length > 0 && baseLetters(qs) === baseLetters(tsx);
      if (!same && !lettersSame) { stats.spansRejected++; continue; } // proof of identical letters failed: drop
    }
    kept.push([ts, te, g]); stats.spansKept++;
    if (extra > 0) timing.set(ts, (timing.get(ts) ?? 0) + extra);
  }
  // silent letters derived from the orthography: hamzat al-wasl and lam shamsiyyah
  for (let i = 0; i < tcp.length; i++) {
    if (tcp[i] === '\u0671') kept.push([i, i + 1, 6]);
  }
  for (let i = 1; i < tcp.length; i++) {
    if (tcp[i] !== '\u0644' || tcp[i - 1] !== '\u0671') continue;
    let j = i + 1, hasMark = false;
    while (j < tcp.length && MARK.test(tcp[j])) { hasMark = true; j++; }
    if (hasMark || j >= tcp.length) continue; // lam carries a vowel/sukun: pronounced
    let k = j + 1, shadda = false;
    while (k < tcp.length && MARK.test(tcp[k])) { if (tcp[k] === '\u0651') shadda = true; k++; }
    if (!shadda) continue;
    const word = tcp.slice(0, k + 3).join('');
    if (/^\u0671\u0644\u0644\u0651?\u064E?\u0647/.test(word.slice(word.indexOf('\u0671')))) continue; // Allah: leave uncoloured
    kept.push([i, i + 1, 6]);
  }
  const cls = new Uint8Array(tcp.length);
  for (const g of PAINT_ORDER) for (const [s, e, gg] of kept) if (gg === g) for (let i = s; i < e; i++) cls[i] = g;
  const spans = [];
  for (let i = 0; i < cls.length;) {
    if (!cls[i]) { i++; continue; }
    let j = i; while (j < cls.length && cls[j] === cls[i]) j++;
    spans.push([i, j, cls[i]]); stats.byGroup[cls[i]] = (stats.byGroup[cls[i]] ?? 0) + 1; i = j;
  }
  return { spans, cls, tw: [...timing.entries()].sort((a, b) => a[0] - b[0]) };
}

// ---------- transliteration ----------
const CONS = { '\u0628': 'b', '\u062A': 't', '\u062B': 'th', '\u062C': 'j', '\u062D': 'ḥ', '\u062E': 'kh', '\u062F': 'd', '\u0630': 'dh',
  '\u0631': 'r', '\u0632': 'z', '\u0633': 's', '\u0634': 'sh', '\u0635': 'ṣ', '\u0636': 'ḍ', '\u0637': 'ṭ', '\u0638': 'ẓ', '\u0639': 'ʿ',
  '\u063A': 'gh', '\u0641': 'f', '\u0642': 'q', '\u0643': 'k', '\u0644': 'l', '\u0645': 'm', '\u0646': 'n', '\u0647': 'h' };
const HAMZA = new Set(['\u0621', '\u0623', '\u0624', '\u0625', '\u0626']);
const FATHA = '\u064E', DAMMA = '\u064F', KASRA = '\u0650', SHADDA = '\u0651', SUKUN = '\u0652', SUKUN2 = '\u06E1';
// Tanween is written two ways: plain (064B/064C/064D) and overlapped before idgham/ikhfa/iqlab (0657/065E/0656).
const FATHATANS = ['\u064B', '\u0657'], DAMMATANS = ['\u064C', '\u065E'], KASRATANS = ['\u064D', '\u0656'];
const MADDA = '\u0653', DAGGER = '\u0670', SMALL_YEH_HIGH = '\u06E7';
const SMALL_WAW = '\u06E5', SMALL_YAA = '\u06E6', IQLAB1 = '\u06E2', IQLAB2 = '\u06ED';
const SILENT = ['\u06DF', '\u06E0'];
const isMark = (ch) => MARK.test(ch) || ch === '\u0640';

// Disjoined letters that open some surahs (read by letter name)
const LETTERS = { '2:1': 'alif-lām-mīm', '3:1': 'alif-lām-mīm', '7:1': 'alif-lām-mīm-ṣād', '10:1': 'alif-lām-rā', '11:1': 'alif-lām-rā',
  '12:1': 'alif-lām-rā', '13:1': 'alif-lām-mīm-rā', '14:1': 'alif-lām-rā', '15:1': 'alif-lām-rā', '19:1': 'kāf-hā-yā-ʿayn-ṣād', '20:1': 'ṭā-hā',
  '26:1': 'ṭā-sīn-mīm', '27:1': 'ṭā-sīn', '28:1': 'ṭā-sīn-mīm', '29:1': 'alif-lām-mīm', '30:1': 'alif-lām-mīm', '31:1': 'alif-lām-mīm',
  '32:1': 'alif-lām-mīm', '36:1': 'yā-sīn', '38:1': 'ṣād', '40:1': 'ḥā-mīm', '41:1': 'ḥā-mīm', '42:1': 'ḥā-mīm', '42:2': 'ʿayn-sīn-qāf',
  '43:1': 'ḥā-mīm', '44:1': 'ḥā-mīm', '45:1': 'ḥā-mīm', '46:1': 'ḥā-mīm', '50:1': 'qāf', '68:1': 'nūn' };

function parseWords(cps) {
  const words = []; let cur = [];
  for (let i = 0; i < cps.length; i++) {
    const ch = cps[i];
    if (ch === ' ' || ch === '\u00A0') { if (cur.length) { words.push(cur); cur = []; } continue; }
    if (ch === '\u0640') { // tatweel: a hamza seat when followed by a hamza mark, otherwise ignorable
      const marks = []; let k = i + 1;
      while (k < cps.length && MARK.test(cps[k])) { marks.push({ ch: cps[k], idx: k }); k++; }
      if (marks.some((m) => m.ch === '\u0654' || m.ch === '\u0655')) { cur.push({ base: '\u0621', baseIdx: i, marks }); i = k - 1; }
      continue;
    }
    if (isMark(ch)) { if (cur.length) cur[cur.length - 1].marks.push({ ch, idx: i }); continue; }
    if (ch === '\u06DE' || ch === '\u06E9') continue;
    cur.push({ base: ch, baseIdx: i, marks: [] });
  }
  if (cur.length) words.push(cur);
  return words;
}

function translitVerse(key, cps) {
  const words = parseWords(cps);
  const out = [];
  out.bounds = []; // [fromPiece, toPiece) in `out` for each Arabic word, in order
  if (LETTERS[key]) { // the disjoined letters are read by name; any words after them are transliterated normally
    for (const t of LETTERS[key].split(/([āīū])/).filter(Boolean)) out.push({ t, is: [], long: /^[āīū]$/.test(t) });
    words.shift();
    out.bounds.push([0, out.length]); // the disjoined letters are one Arabic word
    if (!words.length) return out;
    out.push({ t: ' ', is: [], k: 'sp' });
  }
  const push = (t, is, k) => out.push({ t, is, k });
  words.forEach((w, wi) => {
    const first = out.length;
    if (wi > 0) push(' ', [], 'sp');
    const wordFrom = out.length;
    const norm = w.map((c) => c.base).join('').replace(/\u0671/g, '\u0627');
    const allah = /^[\u0648\u0641\u0628\u062A\u0643]?\u0627?\u0644\u0644\u0647\u0645?$/.test(norm);
    let prevV = null; // last short vowel quality: 'a' | 'i' | 'u'
    let prevTanweenA = false;
    let assimilated = false; // this cluster's gemination already written by the preceding article lam
    const lengthen = (idx, v) => {
      const last = out[out.length - 1];
      const target = v === 'u' ? 'u' : v === 'i' ? 'i' : 'a';
      const long = { a: 'ā', i: 'ī', u: 'ū' }[target];
      if (last && last.k === 'v' && last.t === target) { last.t = long; last.k = 'L'; last.is.push(idx); }
      else push(long, [idx], 'L');
    };
    w.forEach((c, j) => {
      const has = (ch) => c.marks.some((m) => m.ch === ch);
      const idxOf = (ch) => c.marks.find((m) => m.ch === ch)?.idx ?? c.baseIdx;
      const sukun = has(SUKUN) || has(SUKUN2);
      // A shadda on the first letter of a word comes from idgham with the previous word or verse; write it once (orthographic style).
      const shadda = has(SHADDA) && !assimilated && j !== 0;
      const dagger = has(DAGGER);
      // Iqlab (noon or tanween before ba is spoken as m). Decided from context: the small-meem marks (06E2/06ED) also sit on
      // other assimilated tanween in this text, so they cannot be used on their own.
      const nextBase = () => {
        let k = j + 1;
        if (FATHATANS.some(has) && w[k] && (w[k].base === '\u0627' || w[k].base === '\u0649')) k++;
        if (w[k]) return w[k].base;
        return words[wi + 1]?.[0]?.base ?? null;
      };
      const isIqlab = () => nextBase() === '\u0628';
      const tan = FATHATANS.some(has) ? 'a' : DAMMATANS.some(has) ? 'u' : KASRATANS.some(has) ? 'i' : null;
      const v = has(FATHA) ? 'a' : has(DAMMA) ? 'u' : has(KASRA) ? 'i' : null;
      const hasVowel = !!(tan || v);
      const wasAssimilated = assimilated; assimilated = false;
      const wasPrevTanweenA = prevTanweenA; prevTanweenA = false;
      const vowelOut = () => {
        if (dagger) { push('ā', [idxOf(DAGGER)], 'L'); prevV = 'a'; }
        else if (v) {
          const longOut = (v === 'u' && has(SMALL_WAW)) || (v === 'i' && (has(SMALL_YAA) || has(SMALL_YEH_HIGH)));
          if (longOut) { push(v === 'u' ? 'ū' : 'ī', [idxOf(v === 'u' ? DAMMA : KASRA), idxOf(v === 'u' ? SMALL_WAW : (has(SMALL_YAA) ? SMALL_YAA : SMALL_YEH_HIGH))], 'L'); }
          else push(v, [idxOf(v === 'a' ? FATHA : v === 'u' ? DAMMA : KASRA)], 'v');
          prevV = v;
        } else if (tan) {
          push(tan + (isIqlab() ? 'm' : 'n'), [c.marks.find((m) => (tan === 'a' ? FATHATANS : tan === 'u' ? DAMMATANS : KASRATANS).includes(m.ch)).idx], 'tn'); prevV = tan; prevTanweenA = tan === 'a';
        } else prevV = null;
      };
      if (SILENT.some(has)) return;
      const b = c.base;

      if (b === '\u0671') { // hamzat al-wasl
        const initial = wi === 0 && j === 0;
        const next = w[j + 1];
        const article = next && next.base === '\u0644';
        if (initial) {
          if (article) push('a', [c.baseIdx], 'v');
          else { const third = w[j + 2]; push(third && third.marks.some((m) => m.ch === DAMMA) ? 'u' : 'i', [c.baseIdx], 'v'); }
        } else if (j > 0) push('-', [], 'h');
        prevV = null; return;
      }
      const prefixLi = j === 1 && w[0].base === '\u0644' && w[0].marks.some((m) => m.ch === KASRA);
      if (b === '\u0644' && j > 0 && (w[j - 1].base === '\u0671' || prefixLi) && !hasVowel && !dagger && !shadda) { // article lam
        const next = w[j + 1];
        if (!sukun && next && next.marks.some((m) => m.ch === SHADDA)) { // sun letter: lam assimilates
          const nb = next.base;
          const t = HAMZA.has(nb) ? 'ʾ' : (CONS[nb] ?? '');
          push(t, [c.baseIdx, next.baseIdx], 'c');
          if (!allah) push('-', [], 'h');
          assimilated = true; prevV = null; return;
        }
        if (prefixLi) { push('l', [c.baseIdx], 'c'); prevV = null; return; }
        push('l', [c.baseIdx], 'c'); push('-', [], 'h'); prevV = null; return;
      }
      if (b === '\u0627') { // alif
        if (wasPrevTanweenA) return;
        if (has(MADDA) || prevV === 'a') { lengthen(has(MADDA) ? idxOf(MADDA) : c.baseIdx, 'a'); prevV = null; return; }
        prevV = null; return;
      }
      if (b === '\u0622') { push('ʾ', [c.baseIdx], 'c'); push('ā', [c.baseIdx], 'L'); prevV = null; return; }
      if (HAMZA.has(b) || (['\u0648', '\u064A', '\u0627', '\u0649'].includes(b) && (has('\u0654') || has('\u0655')))) {
        push('ʾ' + (shadda ? 'ʾ' : ''), [c.baseIdx], 'c');
        if (!sukun) vowelOut(); else prevV = null; return;
      }
      if (b === '\u0648' || b === '\u064A' || b === '\u0649') { // waw / yaa / alif maqsura
        const isW = b === '\u0648', isY = b === '\u064A';
        if (dagger && !hasVowel) { lengthen(idxOf(DAGGER), 'a'); prevV = null; return; }
        if (hasVowel) { push((isW ? 'w' : 'y') + (shadda ? (isW ? 'w' : 'y') : ''), [c.baseIdx], 'c'); vowelOut(); return; }
        if (b === '\u0649') {
          if (wasPrevTanweenA) return;
          if (sukun && prevV === 'a') { push('y', [c.baseIdx], 'c'); prevV = null; return; } // shay-ʾ, ay
          if (prevV === 'a') lengthen(c.baseIdx, 'a');
          else if (prevV === 'i') lengthen(c.baseIdx, 'i'); // fī, alladhī
          prevV = null; return;
        }
        if (shadda) { push(isW ? 'ww' : 'yy', [c.baseIdx], 'c'); prevV = null; return; }
        if (isW && prevV === 'u' && !sukun) { lengthen(c.baseIdx, 'u'); prevV = null; return; }
        if (isY && prevV === 'i' && !sukun) { lengthen(c.baseIdx, 'i'); prevV = null; return; }
        push(isW ? 'w' : 'y', [c.baseIdx], 'c'); prevV = null; return;
      }
      if (b === '\u0629') { push('t' + (shadda ? 't' : ''), [c.baseIdx], 'ta'); vowelOut(); return; }
      const letter = CONS[b];
      if (!letter) return;
      const text = b === '\u0646' && !hasVowel && !shadda && isIqlab() ? 'm' : letter;
      push(wasAssimilated ? text : (shadda ? text + text : text), [c.baseIdx], 'c');
      vowelOut();
      if (allah && b === '\u0644' && out[out.length - 1]?.k === 'v' && out[out.length - 1].t === 'a' && shadda) { /* Allah: long ā follows the doubled lam */
        lengthen(c.baseIdx, 'a');
      } else if (allah && b === '\u0644' && wasAssimilated && out[out.length - 1]?.k === 'v' && out[out.length - 1].t === 'a') {
        lengthen(c.baseIdx, 'a');
      }
    });
    // "yā ayyuhā"-type vocatives are two words
    const baseStr = w.map((c) => c.base).join('');
    if (baseStr === '\u064A\u0623\u064A\u0647\u0627' || baseStr === '\u064A\u0623\u064A\u062A\u0647\u0627') {
      const k = out.findIndex((p, i) => i > first && p.t === 'ʾ'); if (k > 0) out[k].t = ' ';
    }
    // pausal form at the end of the verse
    if (wi === words.length - 1) {
      let k = out.length - 1;
      while (k > first && (out[k].k === 'sil')) k--;
      const last = out[k];
      if (last && last.k === 'tn') { if (last.t.startsWith('a')) { last.t = 'ā'; last.k = 'L'; } else out.splice(k, 1); }
      else if (last && last.k === 'v') { out.splice(k, 1); }
      const ta = out.map((p) => p.k).lastIndexOf('ta');
      if (ta >= 0 && ta >= out.length - 2) out[ta].t = out[ta].t.replace(/t/g, 'h');
    }
    out.bounds.push([wordFrom, out.length]);
  });
  return out;
}

function runsFor(pieces, cls) {
  const runs = [];
  for (const p of pieces) {
    let g = 0;
    if (p.long) g = 1;
    else {
      for (const i of p.is ?? []) if (i >= 0 && cls[i]) g = cls[i];
    }
    if (p.k === 'sp' || p.k === 'h' || g === 6) g = 0; // silent letters have no sound to colour in the transliteration
    if (runs.length && runs[runs.length - 1][1] === g) runs[runs.length - 1][0] += p.t; else runs.push([p.t, g]);
  }
  return runs.flatMap((r) => r);
}

// ---------- build ----------
fs.mkdirSync(path.join(ROOT, 'src/data/quran'), { recursive: true });
let bytes = 0;
const sample = {}; const mine = {};
for (const c of SURAHS) {
  const surah = {};
  for (const v of c.verses) {
    const key = `${c.id}:${v.id}`; const tcp = Array.from(v.text);
    const { spans, cls, tw } = tajweedSpans(key, tcp);
    const pieces = translitVerse(key, tcp);
    const tr = runsFor(pieces, cls);
    // code-point offset where each piece starts in the joined transliteration
    const at = [0]; for (const p of pieces) at.push(at[at.length - 1] + Array.from(p.t).length);
    const tm = pieces.bounds.flatMap(([from, to]) => [at[from], at[to]]);
    surah[v.id] = { a: v.text, en: EN[key], tj: spans, tr, tw, tm };
    mine[key] = tr.filter((_, i) => i % 2 === 0).join('');
  }
  const file = path.join(ROOT, 'src/data/quran', String(c.id).padStart(3, '0') + '.json');
  const body = JSON.stringify(surah); fs.writeFileSync(file, body); bytes += body.length;
}
console.log(`wrote 114 files, ${(bytes / 1e6).toFixed(2)} MB`);
console.log(`verses: ${stats.verses} (identical text ${stats.identical}, aligned by diff ${stats.aligned})`);
console.log(`annotations: ${stats.spansIn} in, ${stats.spansKept} kept, ${stats.spansRejected} rejected (${(100 * stats.spansKept / stats.spansIn).toFixed(2)}% kept)`);

if (REPORT) {
  // Cross-check against an independent plain transliteration (never shipped): compare consonant skeletons.
  const skel = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/dh|th|z/g, 'z').replace(/kh/g, 'x').replace(/gh/g, 'g').replace(/sh/g, 'S').replace(/[ʾʿ'`-]/g, '').replace(/[aeiouy\s]/g, '').replace(/q/g, 'k').replace(/(.)\1+/g, '$1');
  const lev = (a, b) => { const m = a.length, n = b.length; if (!m || !n) return Math.max(m, n); let prev = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; };
  const other = {}; for (const c of crossCheck) for (const v of c.verses) other[`${c.id}:${v.id}`] = v.transliteration;
  let good = 0, total = 0; const worst = [];
  for (const k of Object.keys(mine)) {
    if (!other[k]) continue; total++;
    const a = skel(mine[k]), b = skel(other[k]); const sim = 1 - lev(a, b) / Math.max(a.length, b.length, 1);
    if (sim >= 0.9) good++; else worst.push([sim, k]);
  }
  console.log(`cross-check vs independent transliteration: ${good}/${total} verses (${(100 * good / total).toFixed(1)}%) have consonant skeletons within 10%`);
  worst.sort((x, y) => x[0] - y[0]);
  for (const [sim, k] of worst.slice(0, 12)) console.log(`${k} ${sim.toFixed(2)}\n  mine : ${mine[k]}\n  other: ${other[k]}`);
  for (const k of ['1:1', '1:2', '2:255', '44:3', '36:1', '112:1', '2:282'.slice(0, 5)]) console.log(`${k}  ${mine[k]}`);
}
