#!/usr/bin/env node
/**
 * Builds the offline word-timing files used by the reader's follow-along highlight:
 *   public/timings/<reciter>/<NNN>.json   { "<ayah>": [[firstWord, endWord, startMs, endMs], ...] }
 *   public/timings/index.json             which reciters have exact timings
 *
 * Source: quran-align by Collin Fair (https://github.com/cpfair/quran-align), release 2016-11-24, licensed
 * CC BY 4.0. Each word of every ayah has a start and end time within the recording. Word indices are 0-based and
 * `endWord` is exclusive, matching the space-separated words of the Tanzil Uthmani text.
 *
 * Run:  node scripts/build-word-timings.mjs --src=/path/to/unzipped/quran-align-data
 *       (download quran-align-data-2016-11-24.zip from the release page above and unzip it)
 *
 * A source file that is not valid JSON (the published Sudais file contains an alignment-tool crash log) is
 * skipped with a warning, and that reciter simply keeps the proportional estimate in the reader.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcArg = process.argv.find((a) => a.startsWith('--src='));
if (!srcArg) { console.error('usage: node scripts/build-word-timings.mjs --src=<dir>'); process.exit(1); }
const SRC = srcArg.slice('--src='.length);

// app reciter id -> quran-align recording (same reciter and take as the audio the app plays)
const RECITERS = {
  alafasy: 'Alafasy_128kbps',
  minshawi: 'Minshawy_Mujawwad_192kbps',
  husary: 'Husary_64kbps',
  abdulbasit: 'Abdul_Basit_Murattal_64kbps',
  shuraym: 'Saood_ash-Shuraym_128kbps',
  rifai: 'Hani_Rifai_192kbps',
  sudais: 'Abdurrahmaan_As-Sudais_192kbps',
};

const out = path.join(ROOT, 'public/timings');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const index = { source: 'quran-align (Collin Fair), CC BY 4.0', reciters: {} };
let total = 0;
for (const [id, file] of Object.entries(RECITERS)) {
  let data;
  try { data = JSON.parse(fs.readFileSync(path.join(SRC, `${file}.json`), 'utf8')); }
  catch (e) { console.warn(`SKIP ${id}: ${file}.json is not valid JSON (${String(e.message).slice(0, 50)}...)`); continue; }

  const bySurah = {};
  let ayahs = 0;
  for (const a of data) {
    if (!Array.isArray(a.segments) || !a.segments.length) continue; // a few ayahs have no timings: they keep the estimate
    const segs = a.segments.filter((s) => Array.isArray(s) && s.length === 4 && s.every(Number.isFinite));
    if (!segs.length) continue;
    (bySurah[a.surah] ??= {})[a.ayah] = segs;
    ayahs++;
  }
  const dir = path.join(out, id);
  fs.mkdirSync(dir, { recursive: true });
  let bytes = 0;
  for (const [surah, body] of Object.entries(bySurah)) {
    const text = JSON.stringify(body);
    fs.writeFileSync(path.join(dir, String(surah).padStart(3, '0') + '.json'), text);
    bytes += text.length;
  }
  index.reciters[id] = { recording: file, ayahs };
  total += bytes;
  console.log(`${id.padEnd(11)} ${ayahs} ayahs, ${Object.keys(bySurah).length} surahs, ${(bytes / 1e6).toFixed(2)} MB`);
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 1));
fs.writeFileSync(path.join(out, 'ATTRIBUTION.txt'),
`Word timings: quran-align by Collin Fair, https://github.com/cpfair/quran-align
Release 2016-11-24. Licensed under Creative Commons Attribution 4.0 International
(https://creativecommons.org/licenses/by/4.0/). Reformatted into per-surah files; no timing values were changed.
`);
console.log(`total ${(total / 1e6).toFixed(2)} MB`);
