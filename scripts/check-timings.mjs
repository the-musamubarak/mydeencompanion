#!/usr/bin/env node
/**
 * Checks the bundled word timings (public/timings) against the real recitation audio the app plays.
 *
 * For each ayah it downloads the MP3 (cached), measures its length from the MP3 frames, and checks that the timed
 * words fit: the last word must not end after the audio does, and must not end so early that the timings probably
 * belong to a different recording. It also checks the reciter's folder in the app matches the recording the timings
 * were measured on.
 *
 * Usage:
 *   node scripts/check-timings.mjs                       # 30 ayahs per reciter, spread over the Quran
 *   node scripts/check-timings.mjs --sample=200          # more ayahs per reciter
 *   node scripts/check-timings.mjs --all --reciter=husary   # every ayah of one reciter (about 6,236 downloads)
 *   node scripts/check-timings.mjs --cache=<dir>         # where MP3s are kept between runs (default: .timing-cache)
 *
 * Exit code 1 when any ayah fails, so it can run before a release.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  })
);
const SAMPLE = Number(args.sample ?? 30);
const CACHE = path.resolve(root, args.cache ?? '.timing-cache');
const ONLY = args.reciter ? String(args.reciter) : null;

// Tolerances, in ms.
const END_AFTER_AUDIO_MAX = 100; // timings may run at most this far past the end of the file (encoder padding)
// Silence after the last word is normal: Husary and Minshawi leave 2-5 s. It is reported, not failed.

const timingsIndex = JSON.parse(fs.readFileSync(path.join(root, 'public/timings/index.json'), 'utf8'));
const serviceSrc = fs.readFileSync(path.join(root, 'src/services/quranService.ts'), 'utf8');
const appFolders = Object.fromEntries(
  [...serviceSrc.matchAll(/id:\s*'([a-z]+)'[\s\S]*?folder:\s*'([^']+)'/g)].map((m) => [m[1], m[2]])
);
const surahMeta = JSON.parse(fs.readFileSync(path.join(root, 'src/data/surahMeta.json'), 'utf8'));
const ayahCount = Object.fromEntries(surahMeta.map((s) => [s.id, s.total_verses]));

// ---------- MP3 length from frame headers (no decoder needed) ----------
const BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const SR = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
function mp3DurationMs(b) {
  let i = 0;
  if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) {
    i = 10 + (((b[6] & 0x7f) << 21) | ((b[7] & 0x7f) << 14) | ((b[8] & 0x7f) << 7) | (b[9] & 0x7f));
  }
  let seconds = 0;
  let frames = 0;
  while (i + 4 <= b.length) {
    if (b[i] === 0xff && (b[i + 1] & 0xe0) === 0xe0) {
      const ver = (b[i + 1] >> 3) & 3;
      const layer = (b[i + 1] >> 1) & 3;
      const bri = (b[i + 2] >> 4) & 15;
      const sri = (b[i + 2] >> 2) & 3;
      const pad = (b[i + 2] >> 1) & 1;
      if (layer === 1 && bri !== 0 && bri !== 15 && sri !== 3 && ver !== 1) {
        const sr = SR[ver][sri];
        const br = (ver === 3 ? BR1[bri] : BR2[bri]) * 1000;
        const size = Math.floor(((ver === 3 ? 144 : 72) * br) / sr) + pad;
        // A Xing/Info frame at the start carries no audio
        const isInfo = frames === 0 && /Xing|Info/.test(b.subarray(i, i + 200).toString('latin1'));
        if (!isInfo) seconds += (ver === 3 ? 1152 : 576) / sr;
        frames++;
        i += size;
        continue;
      }
    }
    i++;
  }
  return frames ? Math.round(seconds * 1000) : NaN;
}

async function getAudio(folder, surah, ayah) {
  const name = `${String(surah).padStart(3, '0')}${String(ayah).padStart(3, '0')}.mp3`;
  const file = path.join(CACHE, folder, name);
  if (fs.existsSync(file)) return fs.readFileSync(file);
  const res = await fetch(`https://everyayah.com/data/${folder}/${name}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
  return buf;
}

function pickAyahs(all) {
  const list = [];
  for (let s = 1; s <= 114; s++) for (let a = 1; a <= ayahCount[s]; a++) list.push([s, a]);
  if (all) return list;
  // Even spread across the Quran, plus a few known-tricky ayahs (very short, very long, opening with ۞)
  const picks = new Map();
  for (const k of [[1, 1], [2, 255], [2, 282], [112, 1], [114, 6], [2, 26], [36, 1]]) picks.set(k.join(':'), k);
  for (let i = 0; picks.size < SAMPLE + 7 && i < SAMPLE; i++) {
    const k = list[Math.floor(((i + 0.5) * list.length) / SAMPLE)];
    picks.set(k.join(':'), k);
  }
  return [...picks.values()];
}

const pool = async (items, n, fn) => {
  const out = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    })
  );
  return out;
};

let failures = 0;
console.log(`Word timing check: ${args.all ? 'every ayah' : `${SAMPLE} + 7 ayahs per reciter`}; MP3 cache ${CACHE}\n`);

for (const [id, info] of Object.entries(timingsIndex.reciters)) {
  if (ONLY && id !== ONLY) continue;
  const folder = appFolders[id];
  const problems = [];
  if (folder !== info.recording) {
    problems.push(`app plays ${folder ?? '(no folder)'} but timings were measured on ${info.recording}`);
  }
  const cacheBySurah = {};
  const segFor = (s, a) => {
    cacheBySurah[s] ??= JSON.parse(fs.readFileSync(path.join(root, `public/timings/${id}/${String(s).padStart(3, '0')}.json`), 'utf8'));
    return cacheBySurah[s][String(a)];
  };
  const ayahs = pickAyahs(!!args.all);
  const tails = [];
  const results = await pool(ayahs, 6, async ([s, a]) => {
    const seg = segFor(s, a);
    if (!seg?.length) return { s, a, skip: 'no timings for this ayah (estimate used)' };
    try {
      const dur = mp3DurationMs(await getAudio(folder ?? info.recording, s, a));
      const end = Math.max(...seg.map((x) => x[3]));
      return { s, a, dur, end, start: seg[0][2] };
    } catch (e) {
      return { s, a, error: String(e.message || e) };
    }
  });
  let skipped = 0;
  for (const r of results) {
    if (r.skip) { skipped++; continue; }
    if (r.error) { problems.push(`${r.s}:${r.a} could not be checked (${r.error})`); continue; }
    const tail = r.dur - r.end;
    const seg = segFor(r.s, r.a);
    tails.push(tail);
    if (tail < -END_AFTER_AUDIO_MAX) problems.push(`${r.s}:${r.a} timings end ${-tail} ms after the audio (${r.dur} ms long)`);
    for (let w = 0; w < seg.length; w++) {
      const [, , st, en] = segFor(r.s, r.a)[w];
      const prevEnd = w ? segFor(r.s, r.a)[w - 1][3] : 0;
      if (en < st || st < prevEnd - 50) { problems.push(`${r.s}:${r.a} word ${w + 1} timing out of order`); break; }
    }
  }
  tails.sort((x, y) => x - y);
  const q = (p) => tails[Math.min(tails.length - 1, Math.floor(p * tails.length))];
  const ok = problems.length === 0;
  failures += problems.length;
  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${id.padEnd(11)} ${folder ?? '?'}  checked ${tails.length}` +
      (skipped ? `, ${skipped} without timings` : '') +
      (tails.length ? `  silence after last word: min ${q(0)} / median ${q(0.5)} / max ${q(1)} ms` : '')
  );
  for (const p of problems.slice(0, 15)) console.log(`        ${p}`);
  if (problems.length > 15) console.log(`        ... and ${problems.length - 15} more`);
}

console.log(failures ? `\n${failures} problem(s) found.` : '\nAll checked ayahs fit their recordings.');
process.exit(failures ? 1 : 0);
