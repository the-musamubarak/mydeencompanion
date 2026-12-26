# My Deen Companion: Teal & Cream UI + exact word highlighter

## Run it
    npm install
    npm run dev        # develop
    npm test           # 32 tests: highlighter on the real Quran data, hadith/dua data integrity, screen render checks
    npm run build      # production build (then `npx cap sync` for the Android/iOS apps)

## What changed
**Look (new default theme "Teal & Cream")**: deep teal header and actions on warm cream, white cards, light-teal icon tiles.
Existing installs move to it once; the old Majestic Emerald and Sage & Gold themes are still selectable in Settings.
- Bottom nav is now Quran, Explore, Home, Duas, My Deen. Settings moved to the gear in each page header.
- Home: teal hero with the app name "My Deen Companion", where you left off and a Continue Reading button, then a curved
  cream sheet with a next-prayer tile, The Quran, a 2-column tile grid, today's verse and daily progress.
- The Quran: Surah | Juz tabs, search, a play button and a favourite heart on every surah. The daily reading goal is
  behind the target button in the header.
- Reader: verse number top-right, action row bottom-left, teal surah hero card.
- Prayer Times: dark night-sky screen.
- New pages: Explore (search across the app's sections) and My Deen (favourites, bookmarks, downloads, settings, about).

**Word highlighter (Arabic and transliteration in step)**
1. Word timings now ship inside the app (`public/timings`, from quran-align, CC BY 4.0) instead of the deprecated
   api.quran.com. Six reciters have exact timings; Sudais keeps the estimate (its source file is corrupt).
2. The audio position is published about 30 times a second (was about 4).
3. Fixed a phantom "word 0" in verses that open with the section sign (۞), which shifted every highlight one word early.
4. The transliteration lights the exact Latin letters of the Arabic word being recited (new `tm` field in the reader
   data), instead of a position guess.
5. A word stays lit through the short gaps between words; timings that do not fit an ayah are ignored for that ayah.

## Rebuilding the data
    node scripts/build-quran-data.mjs                          # reader data (adds the `tm` word map)
    node scripts/build-word-timings.mjs --src=<unzipped quran-align data>

## Round 2: layouts, Hadith, Duas
- **Settings** is now four entries that open bottom sheets: General, Reading, Audio, Prayer & Reminders. Every original
  control was moved intact (a test checks none went missing). Favourites, statistics, legal links and clear-data stay on the page.
- **Hadith** (Explore > Hadith): 23 topics (Faith, Prayer, Charity, Fasting, Manners, Parents, Marriage, Business, Food, Death,
  Repentance, Justice...) with 319 hadith, plus an-Nawawi's Forty and the Forty Hadith Qudsi in full, plus the original 98
  hand-picked hadith. 45 well-known hadith are always included and marked. Each card has Arabic, English, narrator, citation,
  favourite, copy and share. For the original 98, exact references were found for 47 by matching the Arabic.
- **Duas** (new tab): all 132 chapters / 267 duas of Hisn al-Muslim in 10 sections (daily, prayer, home, food and fasting,
  travel, hardship and protection, sickness and death, family, weather, Hajj) with Arabic, transliteration, translation,
  repeat counter, copy and share, and search. Morning and Evening Azkar with its daily-reset counter is one tap away.
- **Favourites** has Surahs | Hadith tabs and works for the new hadith too.
- Data is rebuilt with `node scripts/build-hadith.mjs --src=<dir>` and `node scripts/build-hisn.mjs --src=<file>`.

## Known limits
- **Check licences before you publish.** The hadith English translations and the Hisn al-Muslim text belong to their
  translators/publishers or author; the datasets only dedicate their own compilation to the public domain. See DATA_SOURCES.md.
- **Muslim hadith are cited by book, not number.** The dataset's Muslim numbers do not match the standard numbering, so none is shown.
  Bukhari numbers are the standard ones (checked on every build against known references).
- The hadith selection per topic is automatic (famous ones first, then an even spread through the relevant chapters). It is not
  a scholar's curation: skim each topic and drop anything you don't want in `scripts/build-hadith.mjs`.
- Hadith have no transliteration (only the original 98 do), and no per-hadith grading: the source edition carries none.
- Hisn al-Muslim text is used as published. Repeat counts come from the source and are 1 for most entries even when the
  text says "three times"; the in-text wording is kept.
- Not yet viewed on a device or emulator. The screens render and every test passes, but check the look on a phone.
- Qibla, Calendar and the Morning/Evening Azkar page pick up the new colours but keep their old layouts.
- Explore lists the app's own sections; the reference app's topic index needs content this app does not have.
- The timings were measured on EveryAyah recordings; the app plays Quran.com's copies of the same reciters. Expect them
  to match, but listen to a few verses per reciter. Adjust or report any constant offset.
