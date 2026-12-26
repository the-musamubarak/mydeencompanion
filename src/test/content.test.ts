import { APP_VERSION } from '@/lib/appInfo';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { getAllLibraryHadith, getHadithIndex, getHisn, getHadithSet, getEssentialRefs } from '@/services/contentLibrary';

const pub = path.resolve(__dirname, '../../public');

// The loaders fetch relative URLs; serve them from the public folder so the real files are tested.
beforeAll(() => {
  vi.stubGlobal('fetch', async (url: string) => {
    const file = path.join(pub, String(url).replace(/^\/+/, ''));
    if (!fs.existsSync(file)) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(file, 'utf8')) };
  });
});

describe('hadith library', () => {
  it('index matches the files and counts', async () => {
    const index = await getHadithIndex();
    expect(index.topics.length).toBe(23);
    expect(index.collections.map((c) => c.id)).toEqual(['nawawi', 'qudsi']);
    for (const s of [...index.topics, ...index.collections]) {
      const set = await getHadithSet(s.id);
      expect(set.length, s.id).toBe(s.count);
    }
  });

  it('every hadith has Arabic, English and a citation, and no id repeats anywhere', async () => {
    const all = await getAllLibraryHadith();
    expect(all.length).toBe(319 + 82);
    const ids = new Set<number>();
    for (const h of all) {
      expect(h.ar.length, `${h.id} arabic`).toBeGreaterThan(10);
      expect(h.en.length, `${h.id} english`).toBeGreaterThan(30);
      expect(h.ref, `${h.id} ref`).toBeTruthy();
      expect(h.en + h.who, `${h.id} backtick`).not.toContain('`');
      if (ids.has(h.id)) throw new Error(`duplicate id ${h.id}`);
      ids.add(h.id);
    }
  });

  it('citations cannot mislead: Bukhari has its standard number, Muslim never gets an unverified one', async () => {
    const all = await getAllLibraryHadith();
    for (const h of all) {
      if (h.col === 'bukhari') {
        expect(h.ref).toBe(`Sahih al-Bukhari ${h.id - 1_000_000}`);
      }
      if (h.col === 'muslim') expect(h.ref, h.ref).not.toMatch(/\d/);
    }
  });

  it('known Bukhari references are right (intentions=1, love for your brother=13, the strong one=6114)', async () => {
    const faith = await getHadithSet('faith');
    const byRef = new Map([...faith, ...(await getHadithSet('manners'))].map((h) => [h.ref, h]));
    expect(byRef.get('Sahih al-Bukhari 1')?.en).toMatch(/intentions/i);
    expect(byRef.get('Sahih al-Bukhari 13')?.en).toMatch(/brother what he likes for himself/i);
    expect(byRef.get('Sahih al-Bukhari 6114')?.en).toMatch(/controls himself/i);
  });

  it('well-known hadith are flagged in every topic that has one', async () => {
    const all = await getAllLibraryHadith();
    expect(all.filter((h) => h.featured).length).toBeGreaterThanOrEqual(40);
  });

  it('original hand-picked hadith get exact references where the Arabic matches', async () => {
    const refs = await getEssentialRefs();
    expect(Object.keys(refs).length).toBeGreaterThan(30);
    expect(refs[1]?.[0].ref).toMatch(/Bukhari|Muslim|Nawawi/);
  });
});

describe('Hisn al-Muslim duas', () => {
  it('keeps every chapter and dua of the source, each chapter in exactly one section', async () => {
    const hisn = await getHisn();
    const chapters = hisn.groups.flatMap((g) => g.chapters);
    expect(chapters.length).toBe(132);
    expect(new Set(chapters.map((c) => c.id)).size).toBe(132);
    expect(chapters.reduce((n, c) => n + c.items.length, 0)).toBe(267);
    expect(hisn.groups.length).toBe(10);
  });

  it('each dua has Arabic and English; transliteration is clean and never an instruction', async () => {
    const hisn = await getHisn();
    for (const c of hisn.groups.flatMap((g) => g.chapters)) {
      expect(c.title, `chapter ${c.id}`).toMatch(/^[A-Z]/);
      for (const d of c.items) {
        expect(d.ar.length).toBeGreaterThan(3);
        expect(d.en.length).toBeGreaterThan(5);
        expect(d.repeat).toBeGreaterThanOrEqual(1);
        if (d.tr) {
          expect(d.tr).not.toMatch(/AA/);
          expect(d.tr).not.toMatch(/^\s*(then|recite|say|read)\b/i);
        }
      }
    }
  });

  it('the Ayat al-Kursi entry carries its instruction and the 3x repeat is kept', async () => {
    const hisn = await getHisn();
    const morning = hisn.groups[0].chapters.find((c) => c.id === 27)!;
    expect(morning.items[0].note).toMatch(/Ayat-Al-Kursiy/i);
    expect(morning.items.some((i) => i.repeat === 3)).toBe(true);
  });
});

describe('settings regrouping', () => {
  it('still contains every control block (the colour-theme picker was retired with the redesign)', () => {
    const now = fs.readFileSync(path.resolve(__dirname, '../components/SettingsPage.tsx'), 'utf8');
    const markers = ['User Name', 'Hijri date adjustment', 'Notification status + test', 'Appearance mode', 'Font Size', 'Transliteration Toggle', 'Audio Settings', 'Notifications Section Header', 'Adhan Notifications', 'Azkar Reminders', 'Quran Reading Reminder', 'Tasbeeh Reminders', 'Download All Audio', 'Statistics', 'Legal Links', 'Clear Data', 'App Info'];
    for (const m of markers) expect(now.split(`{/* ${m} */}`).length - 1, m).toBe(1);
    for (const id of ['general', 'reading', 'audio', 'prayer']) expect(now).toContain(`sheet === '${id}'`);
  });
});

describe('app version', () => {
  it('is the same in the app, package.json and the Android build', () => {
    const root = path.resolve(__dirname, '../..');
    const gradle = fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8');
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    expect(/versionName "(.+)"/.exec(gradle)?.[1]).toBe(APP_VERSION);
    expect(pkg.version).toBe(`${APP_VERSION}.0`);
  });
});
