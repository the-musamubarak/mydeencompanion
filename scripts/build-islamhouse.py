"""
Builds the QuranEnc translations and HadeethEnc hadiths that ship inside the app.

    python scripts/build-islamhouse.py [download-folder]

Run it again when QuranEnc or HadeethEnc publish a new version: their terms ask for the latest text, unchanged, with the
source and version shown. Files already in the download folder are reused, so use an empty folder to update.

Writes
  public/translations/<id>/<surah>.json   [[text, notes?], ...] in ayah order
  public/hadeethenc/<lang>/index.json     {topics: [[id, title, parent]], items: [[id, title, [topic ids]]]}
  public/hadeethenc/<lang>/<id % 64>.json {id: {t, e, h, g, s, ar?}}  text, explanation, lessons, grade, source
  public/hadeethenc/ar/<id % 64>.json     {id: Arabic text}
  src/data/islamhouse.json                versions and counts, used for the credits
"""
import collections, io, json, pathlib, re, shutil, sqlite3, sys, tempfile, urllib.request, zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp())
CACHE.mkdir(parents=True, exist_ok=True)
TRANSLATIONS = ['english_saheeh', 'hausa_gummi', 'yoruba_mikail', 'fulani_rwwad', 'french_rashid']
HADITH_LANGS = ['en', 'ha', 'yo', 'ff', 'fr']
BUCKETS = 64
VERSES = [s['total_verses'] for s in json.loads((ROOT / 'src/data/surahMeta.json').read_text('utf-8'))]


def fetch(url, name):
    path = CACHE / name
    if not path.exists():
        req = urllib.request.Request(url, headers={'User-Agent': 'content-builder/1.0'})
        data = urllib.request.urlopen(req, timeout=120).read()
        path.write_bytes(data)
    return path.read_bytes()


def database(url, name):
    archive = zipfile.ZipFile(io.BytesIO(fetch(url, name)))
    files = [i for i in archive.infolist() if not i.is_dir()]
    assert len(files) == 1, f'{name}: expected one file'
    db = sqlite3.connect(':memory:')
    db.deserialize(archive.read(files[0]))
    return db


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), 'utf-8', newline='\n')


def tidy(text):
    """Line endings and outer spaces only; the wording is never touched."""
    return re.sub(r'\n{3,}', '\n\n', (text or '').replace('\r\n', '\n').replace('\r', '')).strip()


def build_translations():
    listing = {t['key']: t for t in json.loads(fetch('https://quranenc.com/api/v1/translations/list', 'list.json'))['translations']}
    out = ROOT / 'public/translations'
    shutil.rmtree(out, ignore_errors=True)
    versions = {}
    for key in TRANSLATIONS:
        info = listing[key]
        rows = database(info['database_url'], f'q_{key}.db').execute('select sura, aya, translation, footnotes from translations order by sura, aya')
        surahs = collections.defaultdict(list)
        for sura, aya, text, notes in rows:
            text, notes = tidy(text), tidy(notes)
            if key == 'english_saheeh':
                # The download repeats the ayah number, "(3) Who believe", and writes notes as "[9]- ". The live API has neither.
                assert text.startswith(f'({aya}) '), (sura, aya)
                text = text[len(f'({aya}) '):]
                notes = re.sub(r'^(\[\d+\])-', r'\1', notes, flags=re.M)
            assert text and aya == len(surahs[sura]) + 1, (key, sura, aya)
            surahs[sura].append([text, notes] if notes else [text])
        assert [len(surahs[n + 1]) for n in range(114)] == VERSES, key
        for sura, verses in surahs.items():
            write(out / key / f'{sura}.json', verses)
        versions[key] = {'title': info['title'], 'version': info['version']}
        print(key, info['version'])
    return versions


def build_hadith():
    out = ROOT / 'public/hadeethenc'
    shutil.rmtree(out, ignore_errors=True)
    arabic, counts = {}, {}
    for lang in HADITH_LANGS:
        db = database(f'https://hadeethenc.com/en/browse/download/{lang}/sqlite', f'h_{lang}.db')
        links = collections.defaultdict(list)
        for topic, hadith in db.execute('select category_id, hadeeth_id from category_hadeeth order by id'):
            links[hadith].append(topic)
        items, buckets = [], collections.defaultdict(dict)
        for i, title, text, explanation, hints, ar, grade, source in db.execute(
            'select id, title, hadeeth, explanation, hints, hadeeth_ar, grade, attribution from hadeeths order by tarteeb, id'
        ):
            ar = tidy(ar)
            entry = {'t': tidy(text), 'g': tidy(grade), 's': tidy(source)}
            assert all(entry.values()) and ar and title and links[i], (lang, i)
            if tidy(explanation):
                entry['e'] = tidy(explanation)
            lessons = [tidy(h) for h in json.loads(hints)] if (hints or '').strip() else []
            if any(lessons):
                entry['h'] = [h for h in lessons if h]
            if arabic.setdefault(i, ar) != ar:
                entry['ar'] = ar  # this language was translated from a newer edition of the Arabic
            items.append([i, tidy(title), links[i]])
            buckets[i % BUCKETS][i] = entry
        topics = [[i, tidy(t), p] for i, t, p in db.execute('select id, title, parent_id from categories order by id')]
        write(out / lang / 'index.json', {'topics': topics, 'items': items})
        for b, entries in buckets.items():
            write(out / lang / f'{b}.json', entries)
        counts[lang] = len(items)
        print('hadith', lang, len(items))
    buckets = collections.defaultdict(dict)
    for i, ar in arabic.items():
        buckets[i % BUCKETS][i] = ar
    for b, entries in buckets.items():
        write(out / 'ar' / f'{b}.json', entries)
    return counts


manifest = {'translations': build_translations(), 'hadith': build_hadith()}
(ROOT / 'src/data/islamhouse.json').write_text(json.dumps(manifest, indent=2) + '\n', 'utf-8', newline='\n')
