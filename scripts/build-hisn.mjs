#!/usr/bin/env node
/**
 * Builds public/duas/hisn.json: the Hisn al-Muslim (Fortress of the Muslim, Sa'id bin 'Ali al-Qahtani) chapters,
 * grouped into sections for the Duas tab.
 *
 * Source: the hisnmuslim.com English dataset (husn_en.json, as mirrored by github.com/wafaaelmaandy/Hisn-Muslim-Json).
 * Run: node scripts/build-hisn.mjs --src=/path/to/husn_en.json
 *
 * Cleaning only: the source's field LANGUAGE_ARABIC_TRANSLATED_TEXT holds the Latin transliteration for most entries but a
 * short instruction ("Recite Ayat al-Kursi...") for others, so they are told apart by their opening words. The source's
 * ASCII "AA" for the letter 'ayn is shown as ʿ. Audio links are dropped (cleartext http and an outside dependency).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcArg = process.argv.find((a) => a.startsWith('--src='));
if (!srcArg) { console.error('usage: node scripts/build-hisn.mjs --src=<husn_en.json>'); process.exit(1); }
const raw = JSON.parse(fs.readFileSync(srcArg.slice(6), 'utf8').replace(/^\uFEFF/, ''));
const chapters = raw.English;

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const GROUPS = [
  { id: 'daily', name: 'Daily Remembrances', ar: 'أذكار اليوم والليلة', ids: [27, 28, 1, 29, 30, 31, 129, 130, 131, 132] },
  { id: 'prayer', name: 'Prayer & Worship', ar: 'الصلاة والعبادة', ids: [12, 13, 14, 15, ...range(16, 26), 32, 33] },
  { id: 'home', name: 'Home & Daily Routine', ar: 'البيت والحياة اليومية', ids: [...range(2, 11), 77, 78, 84, 85, 108, 110, 111] },
  { id: 'food', name: 'Food & Fasting', ar: 'الطعام والصيام', ids: range(68, 76) },
  { id: 'travel', name: 'Travel', ar: 'السفر', ids: range(95, 105) },
  { id: 'hardship', name: 'Hardship, Fear & Protection', ar: 'الكرب والحماية', ids: [...range(34, 46), 82, 83, 88, 92, 94, ...range(122, 126), 128] },
  { id: 'sickness', name: 'Sickness, Death & Funerals', ar: 'المرض والموت والجنائز', ids: range(49, 60) },
  { id: 'family', name: 'Family, Marriage & Social Life', ar: 'الأسرة والمجتمع', ids: [47, 48, 79, 80, 81, 86, 87, 89, 90, 91, 93, 106, 107, 109, 112, 113, 114] },
  { id: 'nature', name: 'Weather & Nature', ar: 'الطقس والطبيعة', ids: [...range(61, 67)] },
  { id: 'hajj', name: 'Hajj & Sacrifice', ar: 'الحج والأضحية', ids: [...range(115, 121), 127] },
];

const INSTRUCTION = /^\s*\(?\s*(then|recite|say|read|repeat|whoever|when|if|after|before|ayat|soorah|surah|the following|three times|once)\b|\[soorah/i;
const tidyArabic = (s) => s.replace(/\s+/g, ' ').replace(/^\(+\s*/, '').replace(/\s*\)+\.?\s*$/, '').trim();
const tidyEnglish = (s) => s.replace(/\s+/g, ' ').replace(/^\(+\s*/, '').replace(/\s*\)+\.?\s*$/, '').trim();
const tidyTranslit = (s) => tidyEnglish(s).replace(/AA/g, 'ʿ');
const tidyTitle = (s) => {
  let t = s.replace(/\s+/g, ' ').replace(/\.$/, '').trim();
  t = t.replace(/^vocation\b/, 'Invocation');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const byId = new Map(chapters.map((c) => [c.ID, c]));
const assigned = new Set(GROUPS.flatMap((g) => g.ids));
const missing = chapters.map((c) => c.ID).filter((id) => !assigned.has(id));
const dup = GROUPS.flatMap((g) => g.ids).filter((id, i, a) => a.indexOf(id) !== i);
if (dup.length) throw new Error('chapters in two groups: ' + dup);
if (missing.length) GROUPS.push({ id: 'more', name: 'More Supplications', ar: 'أدعية أخرى', ids: missing });

let duas = 0, translit = 0, notes = 0, skipped = 0, recovered = 0;
const groups = GROUPS.map((g) => ({
  id: g.id, name: g.name, ar: g.ar,
  chapters: g.ids.filter((id) => byId.has(id)).map((id) => {
    const c = byId.get(id);
    const items = [];
    for (const t of c.TEXT) {
      const ar = tidyArabic(t.ARABIC_TEXT ?? t.Text ?? '');
      let en = tidyEnglish(t.TRANSLATED_TEXT ?? '');
      let side = tidyTranslit(t.LANGUAGE_ARABIC_TRANSLATED_TEXT ?? '');
      // Two source entries (chapters 40 and 74) keep their English in the other field and have no transliteration.
      if (!en && side) { en = tidyEnglish(t.LANGUAGE_ARABIC_TRANSLATED_TEXT); side = ''; recovered++; }
      if (!ar || !en) { skipped++; continue; }
      const item = { ar, en, repeat: Number(t.REPEAT) > 1 ? Number(t.REPEAT) : 1 };
      if (side) {
        if (INSTRUCTION.test(side)) { item.note = side; notes++; } else { item.tr = side; translit++; }
      }
      items.push(item); duas++;
    }
    return { id, title: tidyTitle(c.TITLE), items };
  }).filter((c) => c.items.length),
}));

const out = {
  source: "Hisn al-Muslim (Fortress of the Muslim) by Sa'id bin 'Ali al-Qahtani; text from hisnmuslim.com",
  groups,
};
fs.mkdirSync(path.join(ROOT, 'public/duas'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'public/duas/hisn.json'), JSON.stringify(out));
console.log(`groups ${groups.length}, chapters ${groups.reduce((n, g) => n + g.chapters.length, 0)}, duas ${duas} (transliteration ${translit}, notes ${notes}), skipped ${skipped}, recovered ${recovered}, ungrouped ${missing.length}`);
console.log(groups.map((g) => `${g.name}: ${g.chapters.length}`).join(' | '));
console.log((fs.statSync(path.join(ROOT, 'public/duas/hisn.json')).size / 1024).toFixed(0) + ' KB');
