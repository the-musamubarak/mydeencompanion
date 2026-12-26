#!/usr/bin/env node
/**
 * Builds the offline word-by-word study data used when a word in the reader is tapped:
 *   src/data/words/NNN.json   { ayah: [[meaning, parts, lemma, root, form, rules, audio?], ...] }, one entry per Arabic word
 *   src/data/words/roots.json { root: [location, ...] }, location = surah * 1e6 + ayah * 1e3 + word
 *
 *   parts  [tag, end, ...]          grammar parts; `end` = code-point offset in the word where the part stops
 *   form   e.g. "PERF.3MS"          tense / person of a verb, gender and number of a noun
 *   rules  [code, start, end, ...]  tajweed rules by code-point offset in the word; code + 100 = the rule happens where
 *                                   this word meets the next one
 *   audio  word number of the recording, only when it is not simply this word's number. Recordings are numbered 1, 2, 3...
 *          in word order. (The audio_url values in the Quran.com API skip a number at pause marks and are wrong; not used.)
 *
 * Needs src/data/quran (npm run data:build first). Run: node scripts/build-word-data.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const readJson = (p) => JSON.parse(read(p));

const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DE\u06E9]/g;
const MARK = /\p{Mn}/u;
const letters = (x) => x.replace(/\s/g, '').replace(MARKS, '');
const isLetter = (c) => c !== undefined && letters(c) !== '';
/** Same words, in the same order, as the reader's toWords(): pause marks and the section sign are not words. */
function coreWords(cps) {
  const out = [];
  for (let i = 0; i < cps.length; ) {
    if (/\s/.test(cps[i])) { i++; continue; }
    let j = i;
    while (j < cps.length && !/\s/.test(cps[j])) j++;
    if (letters(cps.slice(i, j).join(''))) out.push({ start: i, end: j });
    i = j;
  }
  return out;
}

// ---------- grammar ----------
const TAG_ORDER = ['noun', 'name', 'adjective', 'verb', 'pronoun', 'pointing', 'relative', 'preposition', 'conjunction', 'article',
  'negative', 'question', 'condition', 'emphasis', 'particle', 'letters', 'time'];
const tagOf = (kind, f) => {
  const has = (x) => f.includes(x);
  if (has('INL')) return 'letters';
  if (has('INTG')) return 'question';
  if (has('COND')) return 'condition';
  if (kind === 'V') return 'verb';
  if (has('DEM') || has('ATT') || has('DIST') || has('ADDR')) return 'pointing';
  if (has('REL')) return 'relative';
  if (kind === 'N') {
    if (has('PRON')) return 'pronoun';
    if (has('PN')) return 'name';
    if (has('ADJ')) return 'adjective';
    if (has('T') || has('LOC')) return 'time';
    return 'noun';
  }
  if (has('DET')) return 'article';
  if (has('P')) return 'preposition';
  if (has('CONJ') || has('REM') || has('CIRC') || has('SUB')) return 'conjunction';
  if (has('NEG') || has('PRO')) return 'negative';
  if (has('EMPH') || has('CERT') || has('LEM:إِنّ') || has('LEM:أَنّ')) return 'emphasis';
  return 'particle';
};
const morph = {};
for (const line of read('scripts/source/words/quran-morphology.txt').split('\n')) {
  const [loc, text, kind, feats] = line.trim().split('\t');
  if (!feats) continue;
  const [s, a, w] = loc.split(':').map(Number);
  ((morph[`${s}:${a}`] ??= [])[w - 1] ??= []).push({ text, kind, f: feats.split('|') });
}
const PERSON = /^[123]?[MF]?[SDP]$|^[MF]$/;

// ---------- tajweed ----------
const R = { madd2: 1, smallAlif: 2, maddJoined: 3, maddSeparate: 4, madd6: 5, letterNames: 6, iwad: 7, silah2: 8, silahLong: 9, ghunnah: 10,
  ikhfa: 11, ikhfaMeem: 12, idghamGhunnah: 13, idgham: 14, idghamMeem: 15, iqlab: 16, qalqalah: 17, qalqalahStop: 18, heavy: 19,
  raaHeavy: 20, raaLight: 21, wasl: 22, sun: 23, izhar: 24, merge: 25 };
function ruleOf(id) {
  const [n, v] = id.split('.');
  if (n === 'madd-tabee-kalimi' || n === 'madd-badal') return R.madd2;
  if (n === 'madd-iwad') return R.iwad;
  if (n === 'madd-silah-sughra') return R.silah2;
  if (n === 'noon-mushaddadah' || n === 'meem-mushaddadah') return R.ghunnah;
  if (n.startsWith('ikhfa-haqiqi')) return R.ikhfa;
  if (n === 'ikhfa-shafawi-meem') return R.ikhfaMeem;
  if (n === 'idgham-shafawi-meem') return R.idghamMeem;
  if (n.startsWith('idgham-bi-ghunnah')) return R.idghamGhunnah;
  if (n.startsWith('idgham-bila-ghunnah')) return R.idgham;
  if (n.startsWith('iqlab')) return R.iqlab;
  if (n === 'qalqalah-kubra') return R.qalqalahStop;
  if (n.startsWith('qalqalah')) return R.qalqalah;
  if (n === 'raa-tafkheem') return R.raaHeavy;
  if (n === 'raa-tarqeeq') return R.raaLight;
  if (n.startsWith('izhar-halqi')) return R.izhar;
  if (n === 'mutamathilain-idgham-kamil') {
    if (['25', '26', '27', '28'].includes(v)) return R.idghamGhunnah; // noon or tanween into noon
    if (v === '23' || v === '24') return 0; // the lam of Allah; meem into meem (already idgham shafawi)
    return R.merge;
  }
  if (n === 'mutajanisain-idgham-naqis') return R.merge;
  return 0; // the maddah stretches are worked out from the printed mark below
}
function lcsMap(a, b) {
  const n = a.length, m = b.length, map = new Array(n).fill(-1);
  let p = 0; while (p < n && p < m && a[p] === b[p]) { map[p] = p; p++; }
  let s = 0; while (s < n - p && s < m - p && a[n - 1 - s] === b[m - 1 - s]) { map[n - 1 - s] = m - 1 - s; s++; }
  const an = n - p - s, bm = m - p - s;
  if (an > 0 && bm > 0) {
    const dp = Array.from({ length: an + 1 }, () => new Uint16Array(bm + 1));
    for (let i = an - 1; i >= 0; i--) for (let j = bm - 1; j >= 0; j--)
      dp[i][j] = a[p + i] === b[p + j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    for (let i = 0, j = 0; i < an && j < bm; ) {
      if (a[p + i] === b[p + j]) { map[p + i] = p + j; i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
    }
  }
  return map;
}
const edition = readJson('scripts/source/quranws-uthmani-hafs.json').ayahs;
const annotations = readJson('scripts/source/quranws-annotations.json');
// Rules that only happen when one word is read into the next
const CROSSING = new Set([R.ikhfa, R.ikhfaMeem, R.idghamGhunnah, R.idgham, R.idghamMeem, R.iqlab, R.izhar, R.merge]);
const HAMZA = 'ءأإؤئ\u0654\u0655';
const HEAVY = 'خصضغطقظ';
const MADDAH = '\u0653', DAGGER = '\u0670', SMALL_WAW = '\u06E5', SMALL_YEH = '\u06E6';
let dropped = 0, kept = 0;

/** Tajweed rules for one ayah as [code, start, end, crossesIntoNextWord], offsets into our text. */
function rulesFor(key, cps, words) {
  const out = [];
  const src = Array.from(edition[key] ?? '');
  const map = lcsMap(src, cps);
  const wordAt = (i) => words.findIndex((w) => i >= w.start && i < w.end);
  const markEnd = (i) => { let j = i + 1; while (j < cps.length && MARK.test(cps[j])) j++; return j; };
  const hasMaddah = (s, e) => { for (let i = s; i < markEnd(e - 1); i++) if (cps[i] === MADDAH) return true; return false; };

  for (const [s, e, r] of annotations.spans[key] ?? []) {
    const code = ruleOf(annotations.ruleIds[r]);
    if (!code) continue;
    let a = -1, b = -1;
    for (let i = s; i < e; i++) if (map[i] >= 0) { if (a < 0) a = map[i]; b = map[i] + 1; }
    const same = a >= 0 && letters(src.slice(s, e).join('')) === letters(cps.slice(a, b).join(''));
    if (!same) { dropped++; continue; } // only keep a rule when it sits on exactly the same letters
    kept++;
    const wi = wordAt(a);
    if (wi < 0) continue;
    const cross = CROSSING.has(code) && b > words[wi].end;
    if (code === R.madd2 || code === R.silah2) {
      if (hasMaddah(a, b)) continue; // longer stretch, handled below
      // before a joining alif the long vowel is dropped when reading on
      if (code === R.madd2 && b >= words[wi].end - 1 && words[wi + 1] && cps[words[wi + 1].start] === 'ٱ' && markEnd(b - 1) >= words[wi].end) continue;
      const small = code === R.madd2 && cps.slice(a, markEnd(b - 1)).includes(DAGGER);
      let from = a;
      for (let i = b - 1; i > a; i--) if (isLetter(cps[i]) || cps[i] === DAGGER) { from = i; break; } // colour the long vowel itself
      out.push([small ? R.smallAlif : code, from, Math.min(markEnd(b - 1), words[wi].end), 0]);
      continue;
    }
    out.push([code, a, b > words[wi].end ? words[wi].end : Math.min(markEnd(b - 1), words[wi].end), cross ? 1 : 0]);
  }

  words.forEach((w, wi) => {
    const text = cps.slice(w.start, w.end);
    const opening = morph[key]?.[wi]?.[0]?.f.includes('INL');
    if (opening) { out.push([R.letterNames, w.start, w.end, 0]); return; }
    for (let i = w.start; i < w.end; i++) {
      const c = cps[i];
      if (c === MADDAH) {
        let from = i - 1;
        while (from > w.start && MARK.test(cps[from]) && ![DAGGER, SMALL_WAW, SMALL_YEH].includes(cps[from])) from--;
        let j = i + 1;
        while (j < w.end && MARK.test(cps[j]) && !HAMZA.includes(cps[j])) j++;
        if (j < w.end && cps[j] === 'ـ') j++;
        // the silent alif written after a plural waw (قَالُوٓا۟)
        const silentAlif = cps[j] === 'ا' && letters(cps.slice(j, w.end).join('')).length === 1;
        const atEnd = j >= w.end || silentAlif;
        const silah = cps[from] === SMALL_WAW || cps[from] === SMALL_YEH;
        const calling = /^[يه]\u064E\u0670\u0653/.test(text.join('')) && from - w.start <= 2; // yā and hā joined to the next word
        const code = atEnd ? (silah ? R.silahLong : R.maddSeparate)
          : HAMZA.includes(cps[j]) ? (calling ? R.maddSeparate : R.maddJoined) : R.madd6;
        out.push([code, from, i + 1, atEnd ? 1 : 0]);
      } else if (c === 'ا' && cps[i - 1] === '\u064E' && cps[i - 2] === 'ء' && !MARK.test(cps[i + 1] ?? '') &&
        !(i + 1 >= w.end && words[wi + 1] && cps[words[wi + 1].start] === 'ٱ')) out.push([R.madd2, i, i + 1, 0]); // ءَا, spelt differently in the source
      else if (HEAVY.includes(c)) out.push([R.heavy, i, markEnd(i), 0]);
      else if (c === 'ٱ') {
        out.push([R.wasl, i, i + 1, 0]);
        if (cps[i + 1] === 'ل' && isLetter(cps[i + 2]) && cps.slice(i + 3, markEnd(i + 2)).includes('\u0651') &&
          !(cps[i + 2] === 'ل' && letters(cps.slice(i, w.end).join('')).startsWith('ٱلله'))) out.push([R.sun, i + 1, markEnd(i + 2), 0]);
      }
    }
  });

  const per = words.map(() => []);
  const seen = new Set();
  for (const [code, a, b, x] of out.sort((p, q) => p[1] - q[1] || p[0] - q[0])) {
    const wi = wordAt(a);
    const id = `${wi}:${code}:${a}`;
    if (wi < 0 || seen.has(id)) continue;
    seen.add(id);
    per[wi].push(code + (x ? 100 : 0), a - words[wi].start, Math.min(b, words[wi].end) - words[wi].start);
  }
  return per;
}

// ---------- build ----------
const meanings = readJson('scripts/source/words/quran-com-words.json');
const pad = (n) => String(n).padStart(3, '0');
const outDir = path.join(ROOT, 'src/data/words');
fs.mkdirSync(outDir, { recursive: true });
const roots = {};
const stats = { words: 0, unsplit: 0, bytes: 0, rules: {}, tags: {} };
for (let s = 1; s <= 114; s++) {
  const verses = readJson(`src/data/quran/${pad(s)}.json`);
  const file = {};
  for (const id of Object.keys(verses)) {
    const key = `${s}:${id}`;
    const cps = Array.from(verses[id].a);
    const words = coreWords(cps);
    // Our text writes إِلْ يَاسِينَ (37:130) as two words where the sources have one; both halves share its entry.
    const from = words.map((_, i) => (key === '37:130' && i === 3 ? 2 : i));
    const g = morph[key], m = meanings[key];
    if (from[from.length - 1] + 1 !== g.length || g.length !== m.length) throw new Error(`${key}: word counts differ`);
    const rules = rulesFor(key, cps, words);
    file[id] = words.map((w, i) => {
      const segs = g[from[i]];
      const text = cps.slice(w.start, w.end);
      const split = key === '37:130' && i >= 2;
      const strip = (x) => letters(x).replace(/[اٱآأإؤئءىي]/g, '');
      if (!split && strip(text.join('')) !== strip(segs.map((x) => x.text).join(''))) throw new Error(`${key}:${i + 1} letters differ`);
      // cut our own spelling at the same letter counts as the grammar parts
      const parts = [];
      const total = segs.reduce((n, x) => n + letters(x.text).length, 0);
      const canCut = !split && total === letters(text.join('')).length;
      if (!canCut) stats.unsplit++;
      let pos = 0;
      segs.forEach((x, k) => {
        const tag = TAG_ORDER.indexOf(tagOf(x.kind, x.f));
        let n = letters(x.text).length;
        while (pos < text.length && (n > 0 || !isLetter(text[pos]))) { if (isLetter(text[pos])) n--; pos++; }
        const end = k === segs.length - 1 ? text.length : canCut ? pos : 0;
        if (parts.length && parts[parts.length - 2] === tag) parts[parts.length - 1] = end;
        else parts.push(tag, end);
        stats.tags[TAG_ORDER[tag]] = (stats.tags[TAG_ORDER[tag]] ?? 0) + 1;
      });
      const main = segs.find((x) => x.f.some((y) => y.startsWith('ROOT:'))) ?? segs.find((x) => !x.f.includes('PREF') && !x.f.includes('SUFF')) ?? segs[0];
      const field = (n) => main.f.find((y) => y.startsWith(n))?.slice(n.length) ?? '';
      const root = field('ROOT:');
      const form = main.f.filter((y) => ['PERF', 'IMPF', 'IMPV', 'PASS'].includes(y) || PERSON.test(y)).join('.');
      if (root) (roots[root] ??= []).push(s * 1e6 + Number(id) * 1e3 + (i + 1));
      const [meaning] = m[from[i]];
      for (let r = 0; r < rules[i].length; r += 3) stats.rules[rules[i][r]] = (stats.rules[rules[i][r]] ?? 0) + 1;
      stats.words++;
      const entry = [meaning.trim(), parts, field('LEM:'), root, form, rules[i]];
      if (from[i] !== i) entry.push(from[i] + 1);
      return entry;
    });
  }
  const body = JSON.stringify(file);
  stats.bytes += body.length;
  fs.writeFileSync(path.join(outDir, `${pad(s)}.json`), body);
}
fs.writeFileSync(path.join(outDir, 'roots.json'), JSON.stringify(roots));
console.log(stats, 'roots', Object.keys(roots).length, 'rules kept', kept, 'dropped', dropped);
