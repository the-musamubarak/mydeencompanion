<div align="center">

<img src="design/store/play-store-icon-512.png" alt="My Deen Companion app icon" width="112">

# My Deen Companion

بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ

The Quran, your prayers and daily remembrance in one calm Android app.<br>
Free, with no ads and no account.

<a href="https://play.google.com/store/apps/details?id=com.deencompanion.app"><img src="https://img.shields.io/badge/Google_Play-Get_the_app-0B6B4F?style=for-the-badge&logo=googleplay&logoColor=white" alt="Get My Deen Companion on Google Play" height="40"></a>

<img src="design/play-store/feature-graphic-1024x500.png" alt="My Deen Companion" width="100%">

</div>

## Screenshots

| Follow each word | Quran in your language | Hadith in five languages | Explained hadith |
|:---:|:---:|:---:|:---:|
| <img src="design/play-store/phone-screenshots/01-follow-every-word-as-its-recited.png" alt="Quran reader highlighting the word being recited" width="200"> | <img src="design/play-store/phone-screenshots/02-read-the-quran-in-your-language.png" alt="Al-Fatihah with the Hausa translation and its source" width="200"> | <img src="design/play-store/phone-screenshots/03-explained-hadith-in-five-languages.png" alt="Hadith page with a tile for each language" width="200"> | <img src="design/play-store/phone-screenshots/04-understand-the-hadith-you-read.png" alt="A hadith in Hausa with its grade, source and explanation" width="200"> |

| Word meanings | Home | Prayer times | Qibla |
|:---:|:---:|:---:|:---:|
| <img src="design/play-store/phone-screenshots/05-tap-any-word-for-its-meaning.png" alt="Popup with the meaning and root of an Arabic word" width="200"> | <img src="design/play-store/phone-screenshots/06-your-day-built-around-the-prayers.png" alt="Home screen with the next prayer" width="200"> | <img src="design/play-store/phone-screenshots/07-prayer-times-and-adhan-wherever-you-are.png" alt="Prayer times for Abuja" width="200"> | <img src="design/play-store/phone-screenshots/08-find-the-qibla-anywhere.png" alt="Qibla compass facing the Kaaba" width="200"> |

**Tap any word** for its meaning, grammar, root, tajweed rules and sound:

<img src="design/word-popup/word-popup.png" alt="The word popup: meaning, pronunciation, word family and letter guide" width="100%">

## What's new in 4.8

- Quran translations in English, Hausa, Yoruba, Fulani and French, with the translators' notes
- Hadith with their grade and explanation in the same five languages, one tap away on the new Hadith tab
- "Today" is now "Home" in the bottom bar
- Shared images show the full text and its source
- Fixes: letters no longer go missing while searching hadith on slow phones, and hadith topic names fit on small screens

## Features

**Quran**
- Word-by-word highlighting in time with the reciter. Exact timings for six of the seven reciters; Al-Sudais uses an estimate
- Tap a word for its meaning, grammar, root, tajweed and sound
- Tajweed colours and transliteration
- Translations in English, Hausa, Yoruba, Fulani and French, with the translators' notes, all offline
- Verse cards or a mushaf page, browsing by surah or juz, and offline downloads
- Bookmark collections and favourite ayahs

**Prayer**
- Prayer times for your location, with 12 calculation methods
- Adhan in three voices, heard even when the phone is on silent (you can turn that off), and a Hijri calendar
- A Qibla compass set to true north that vibrates when you face the Kaaba

**Remembrance**
- Hadith by topic, An-Nawawi's Forty and the Forty Hadith Qudsi
- Over 2,300 hadith with their grade and explanation, in the same five languages (fewer in some)
- Duas from Hisn al-Muslim, morning and evening azkar, and a tasbeeh

**Habits**
- Reading goals, a daily streak, reminders, and monthly and yearly wraps
- Share verses, hadith and duas as images

## Built with

React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui and Capacitor 8. Supports Android 7.0 (API 24) and later.

## Run it on your computer

You need [Node.js](https://nodejs.org).

```bash
git clone https://github.com/the-musamubarak/mydeencompanion.git
cd mydeencompanion
npm install
npm run dev
```

Then open http://localhost:8080.

## Build the Android app

You also need [Android Studio](https://developer.android.com/studio). The build scripts are for Windows PowerShell.

| Command | What it does |
|---|---|
| `npm run apk` | Builds a debug APK for testing |
| `npm run keystore` | Saves your signing password on your computer |
| `npm run apk:release` | Builds the signed APK and AAB for the Play Store |
| `npm run android` | Opens the project in Android Studio |

Finished files go to `apk-output/`.

A release build needs your own signing key. Copy `android/keystore.properties.example` to `android/keystore.properties` and fill in the copy. **Never commit the key or `keystore.properties`**; both are ignored by Git.

For each Play Store update, raise `versionCode` in `android/app/build.gradle`, and keep the version the same there, in `package.json` and in `src/lib/appInfo.ts`.

## Check your changes

```bash
npm test
npm run lint
```

## Update the translations and explained hadith

```bash
python scripts/build-islamhouse.py
```

This downloads the latest versions from QuranEnc.com and HadeethEnc.com. Run it before every release: their permission asks for the latest version, unchanged, with the source shown beside the text.

## Project layout

| Folder | Contents |
|---|---|
| `src/components` | Screens and interface; `reader/` is the Quran reader |
| `src/services` | Quran data, prayer times, notifications, sharing |
| `src/data` | Quran text and word data, bundled for offline use |
| `public` | Word timings, hadith, duas and adhan audio |
| `scripts` | Data builders and Android build scripts |
| `android` | The Android project |
| `design` | Store listing images and text |

## Privacy

Your name, bookmarks and reading history stay on your phone. If you allow location, an approximate position (rounded to about 1 km) is sent to BigDataCloud to look up your city name. Recitations are streamed from everyayah.com, and single-word sounds from Quran.com's audio service.

## Sources and credits

- Arabic text: [Tanzil Project](https://tanzil.net), CC BY 3.0
- Translations: [QuranEnc.com](https://quranenc.com), unchanged, with version numbers shown in the app. Also Marmaduke Pickthall (1930), public domain
- Explained hadith: [HadeethEnc.com](https://hadeethenc.com)
- Tajweed annotations: Quranpedia, CC BY 4.0
- Word timings: [quran-align](https://github.com/cpfair/quran-align) by Collin Fair, CC BY 4.0
- Word meanings and word recordings: [Quran.com](https://quran.com)
- Grammar and roots: [Quranic Arabic Corpus](https://corpus.quran.com) by Kais Dukes, GPL, through [quran-morphology](https://github.com/mustafa0x/quran-morphology)
- Hadith by topic: [hadith-api](https://github.com/fawazahmed0/hadith-api)
- Duas: Hisn al-Muslim by Sa'id bin Ali al-Qahtani

Some permissions are still being confirmed. [DATA_SOURCES.md](DATA_SOURCES.md) lists every source, its licence and what is open. Third-party content keeps its own terms, so check them before reusing it.

The transliteration and tajweed notes are study aids and may contain mistakes. Please learn recitation with a qualified teacher.

## Licence

The app's code is under the [MIT licence](LICENSE): you may use, change and share it if you keep the copyright notice.

The Quran data, translations, hadith, duas, audio, and the app's name and icon are not covered. The grammar data is under the GNU GPL version 3. [THIRD_PARTY.md](THIRD_PARTY.md) lists the terms for each.

## A sadaqah jariyah

Developed and maintained by **Musa Mubarak Abdulaziz** for the sake of Allah, as a sadaqah jariyah. If it benefits you, please remember the developer in your duas.

Corrections and suggestions are welcome: [themusamubarak.dev@gmail.com](mailto:themusamubarak.dev@gmail.com) · [themusamubarak.name.ng](https://themusamubarak.name.ng)
