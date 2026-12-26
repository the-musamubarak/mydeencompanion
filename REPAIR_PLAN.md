# My Deen Companion — Repair, Audio and Rebrand Plan

Companion to `AUDIT.md`. Design mockups: `design/mockups.html` (open in a browser), screenshots in `design/screens/`.

The work is in six phases. Each phase ends with something you can install and test on a phone. Phases 1 and 2 fix
what is broken; nothing new is built on top of bugs.

---

## Phase 1 — Audio that always plays (2–3 days)

**Goal:** all 7 reciters play, online and offline, with no gaps between ayahs and with lock-screen controls.

| Task | Where | Detail |
|---|---|---|
| 1.1 One audio host | `src/services/quranService.ts` `getAudioUrl` | Stream every reciter from EveryAyah, using the **exact recording folder the word timings were measured on** (table below). Delete the `verses.quran.com` branch and the unused `quranRecitationIds`. One function builds every URL: streaming, downloads and Settings all call it (Settings currently builds its own URL). |
| 1.2 Play downloaded audio | `src/hooks/useGlobalAudio.tsx` | Before streaming, look up the downloaded file; play it if present. |
| 1.3 Store downloads as files | `useOfflineAudio.ts` → `@capacitor/filesystem` | WebView storage (IndexedDB) can be wiped by Android when space is low. Save MP3s to the app's data folder instead; keep a small index of what is downloaded. Show size per surah and "Download all (≈ x GB)". |
| 1.4 Gapless ayah-to-ayah | `useGlobalAudio.tsx` | Keep a second player that preloads the next ayah while the current one plays, then swap. Removes the half-second silence between ayahs that makes recitation feel broken. |
| 1.5 Background playback and lock screen | new native plugin or community media plugin | WebView audio stops when the screen turns off on many Android phones. Move playback to a native media service (ExoPlayer) with a media notification (play/pause/next, surah and reciter name), add `FOREGROUND_SERVICE_MEDIA_PLAYBACK` permission. This is what users expect from a Quran app. |
| 1.6 Errors the user can act on | player UI | On failure: "Couldn't load this ayah. Check your connection or download the surah." with Retry. No more silent stops. |

**Reciter table (audio folder = timing source)**

| Reciter | EveryAyah folder | Word timings |
|---|---|---|
| Mishary Alafasy | `Alafasy_128kbps` | Exact (quran-align) |
| Mahmoud Al-Husary | `Husary_64kbps` (was 128) | Exact |
| Abdul Basit (Murattal) | `Abdul_Basit_Murattal_64kbps` (was 192) | Exact |
| Al-Minshawi (Mujawwad) | `Minshawy_Mujawwad_192kbps` | Exact |
| Saud Al-Shuraym | `Saood_ash-Shuraym_128kbps` | Exact |
| Hani Ar-Rifai | `Hani_Rifai_192kbps` | Exact |
| Abdul Rahman Al-Sudais | `Abdurrahmaan_As-Sudais_192kbps` | Estimate → make exact in Phase 2 |

**Done when:** every reciter plays ayah 1:1, 2:255 and 114:6 online and in airplane mode after download; screen off for
5 minutes keeps playing; no audible gap between ayahs.

## Phase 2 — Highlighter accuracy (2–3 days)

**Goal:** the highlighted word changes when the reciter starts the word, on a mid-range Android phone, for every reciter.

| Task | Detail |
|---|---|
| 2.1 Automatic timing check | A script (`scripts/check-timings.mjs`) that downloads each reciter's MP3s once, reads their real duration, and checks all 6,236 ayahs: last word must end before the audio does, and no more than 1.5 s early. Run it before every release. Any ayah that fails falls back to the estimate and is listed for review. |
| 2.2 Latency offset | Android audio output is 40–150 ms behind `currentTime`. Look ahead by a default of 80 ms, with a "Highlight timing" slider in Settings → Audio (−200 to +200 ms) for users with Bluetooth earphones (which add 150–250 ms; detect and add automatically when possible). |
| 2.3 Instant highlight | Remove the 150 ms colour fade on words. The new style (design): the current word on a solid saffron pill, words already recited in full ink, words to come in grey, and the same word underlined in saffron in the transliteration. Readable in sunlight. |
| 2.4 Smooth on cheap phones | Move the playback position out of the global React state into a small store that only the active verse listens to. Today all 286 verses of Al-Baqarah are re-checked 30 times a second. |
| 2.5 Exact timings for Sudais | Run the open-source quran-align tool on the Sudais recording ourselves, or license segment data from another source (check its licence first). Until then the reciter shows no "Word by word" badge. |
| 2.6 Word follow in page (mushaf) view | Reuse the same word renderer there. |
| 2.7 Fix the estimate at 0.5× / 2× speed | Remove the wrong division by playback speed in `readerText.ts`. |
| 2.8 Listening QA | 20 fixed ayahs per reciter (short, long, with madd, with waqf marks, with ۞). A person listens and ticks each. Results kept in the repo. |

**Done when:** the timing check passes for 6 reciters with 0 failures (or each failure is understood), and the listening
QA sheet is all ticks on a real phone, wired and Bluetooth.

## Phase 3 — Prayer times you can trust (2–3 days)

| Task | Detail |
|---|---|
| 3.1 One engine | Remove the AlAdhan web request. Every screen, the adhan notification and the home-screen widget use the on-device `adhan` library: same minute everywhere, works offline. |
| 3.2 Correct time zones | Work with real date objects, never "12:19 PM" strings. With GPS, use the phone's time zone. For a city picked by hand, look up that city's time zone and show times in it, with a note "Times shown in Makkah time". Fixes the wrong "4h 15m remaining". |
| 3.3 Settings users ask for | Asr: Standard / Hanafi. High-latitude rule (automatic above 48°). Per-prayer ± minutes "to match your mosque". Default calculation method chosen from the country (e.g. Nigeria → Muslim World League, Pakistan → Karachi, USA → ISNA, Saudi → Umm al-Qura), always changeable. |
| 3.4 Live countdown | One shared clock that ticks every second, rolls to tomorrow's Fajr after Isha, and refreshes at midnight and when the phone wakes. |
| 3.5 Reliable adhan | Schedule 7 days ahead (Android allows it), reschedule after reboot and once a day in the background. Adhan sound through an Android notification channel, so it plays with the app closed. Ask for "Alarms & reminders" permission with a clear explanation. Remove `USE_EXACT_ALARM` from the manifest. |
| 3.6 Tests | Known-good times for 6 cities (Lagos, Makkah, London, Karachi, Jakarta, Oslo in summer) per method and madhab, checked against published timetables. |

**Done when:** Home, Prayer times, the notification and the widget show the same minute; the tests pass; the adhan
plays with the app swiped away and after a reboot.

## Phase 4 — New design (6–8 days)

What the mockups show, and how it maps onto the code.

**Design system** (`src/index.css`, `tailwind.config.ts`)
- Colours: Lapis `#2340A0` (brand, Quran), Turquoise `#129E9A` (Duas), Saffron `#F4B740` (highlight, night accents),
  Rose `#C9567A` (Tasbeeh), Ink `#101935` (text), Paper `#F4F6FB` (background). Light, dark and auto (by Maghrib/sunrise)
  modes. The 8 colour themes are retired: one strong identity reads as premium; eight reads as unfinished.
- Five prayer skies (Fajr, Dhuhr, Asr, Maghrib, Isha) used behind the hero on Home and Prayer times, chosen by the
  current prayer period. This is the app's signature.
- Type: Readex Pro for the interface (designed for Arabic and Latin together), Amiri Quran for the Quran text. DM Sans
  and DM Serif Display are removed.
- Safe areas: `viewport-fit=cover`, `@capacitor/status-bar`, status bar colour per screen, so nothing hides under the
  camera notch or gesture bar on Android 15+.

**Screens**

| Screen | Change | Files |
|---|---|---|
| Welcome | One screen instead of 3 flows (~12 taps): what the app does, location and notification permissions explained, "Allow and continue" or "Choose a city instead". Name is asked later in Settings, optional. No streak pop-up until day 3. | `WelcomeScreen.tsx`, `AppTutorial.tsx` (removed), `StreakCelebration.tsx` |
| Home ("Today") | Sky hero with the current/next prayer in large type, a live countdown and the sun/moon arc. "Continue reading" card with one-tap play. Four shortcuts (Quran, Duas, Qibla, Tasbeeh). Verse for today or evening adhkar depending on time. | `HomePage.tsx`, new `SkyHero.tsx`, `SkyArc.tsx`, `NextPrayerCard.tsx` |
| Bottom navigation | 4 tabs: Today, Quran, Duas, You. Explore becomes the search button on Today. Hidden inside the reader. | `BottomNav.tsx`, `App.tsx` routes |
| Quran list | Search, Surah / Juz tabs, last-read at top, download state per surah, reciter badge. | `QuranListPage.tsx`, `JuzListPage.tsx` |
| Reader | Compact header that shrinks on scroll, thin reading-progress line, verses as open text with the active verse raised on a white card, saffron word highlight, floating dark player with reciter, "Word by word" badge, ayah count and seek. Reciter, translation, tajweed and font size move to the "Aa" sheet. | `SurahReader.tsx`, `reader/VerseCard.tsx`, `GlobalAudioPlayer.tsx`, `reader/DisplayChips.tsx` |
| Prayer times | Sky header with arc and Gregorian + Hijri date, the six times as rows (past dimmed, current raised with countdown), bell per prayer, Asr Standard/Hanafi, method, "Adjust minutes". No error toast on open. | `PrayerTimesPage.tsx` |
| Duas, Hadith | Turquoise accent, two-line subtitles (no truncation), counters styled as tasbeeh beads. | `DuasPage.tsx`, `DuaChapterPage.tsx`, `HadithPage.tsx`, `AzkarPage.tsx` |
| Qibla, Calendar, Tasbeeh | Brought onto the new system (they still use the old layout). Qibla gets the sky header and a large compass with haptic tick when aligned. | `QiblaPage.tsx`, `IslamicCalendarPage.tsx`, `TasbeehPage.tsx` |
| You | Profile name, favourites, bookmarks, downloads with storage used, settings, about. | `MyDeenPage.tsx`, `SettingsPage.tsx` |
| Polish | Skeleton loaders instead of spinners, empty states that say what to do, haptics on counters and play, motion only where it answers a tap; reduced-motion respected. | shared components |

**Done when:** every screen matches the mockups on a 360-px and a 412-px wide phone, in light and dark, with no text
under the status bar, and a screen reader can reach every control.

## Phase 5 — Rebrand assets (1–2 days)

| Asset | Detail |
|---|---|
| App icon | Lapis tile, saffron eight-point star, turquoise crescent, **no text**. Android adaptive icon (foreground + background layers) and a monochrome layer for themed icons on Android 13+. Replaces every `mipmap-*` file. |
| Splash | Lapis background with the star, matching the icon; same in dark mode. `res/drawable*/splash*`, `values*/splash_colors.xml`. |
| Notification icon | White star silhouette; accent colour Lapis (currently sage `#5C7860`). `ic_stat_icon.xml`, `capacitor.config.ts`. |
| Home-screen widgets | Prayer widget with the current prayer's sky; Ayah widget on Paper with Amiri Quran. `res/layout/widget_*.xml`. |
| Web/meta | `index.html` theme colour, favicon, `app-icon.png`. |
| Play Store listing | 512×512 icon, 1024×500 feature graphic (the five skies across a single arc), 6–8 phone screenshots built from the new screens with one plain caption each ("Know the next prayer at a glance", "Follow every word as it is recited", ...), short description under 80 characters. |

The name stays **My Deen Companion**.

## Phase 6 — Release readiness (2–3 days)

| Task | Detail |
|---|---|
| Licences (**blocker**) | Get written permission or replace: hadith English translations, Hisn al-Muslim text, EveryAyah audio terms, Tanzil text diff check. See `DATA_SOURCES.md`. A copyright complaint can remove the app from Play. |
| Build | Release signing key (kept outside the repo), `versionCode`/`versionName` scheme, `minifyEnabled true` with tested ProGuard rules, Android App Bundle. |
| Permissions | Remove `USE_EXACT_ALARM`; request `POST_NOTIFICATIONS` through Capacitor, not the web API; add the media-playback foreground service type. |
| Play Console | Data-safety form (location used on device only; network calls listed), privacy-policy URL matching the in-app page, content rating, target audience. |
| Quality | Test on at least one low-end (2–3 GB RAM) and one current Android phone; Play pre-launch report clean; crash reporting added; remove `console.log` and the `lovable-tagger` dependency; the slow test gets a longer timeout. |
| Store test track | Internal testing → closed testing with 12+ testers for 14 days (required for new personal developer accounts) → production. |

---

## Order and timing

| Phase | Days | Can start |
|---|---|---|
| 1 Audio | 2–3 | now |
| 2 Highlighter | 2–3 | after 1 |
| 3 Prayer times | 2–3 | now (independent of 1–2) |
| 4 New design | 6–8 | after 3 (Home and Prayer times depend on the new engine) |
| 5 Rebrand assets | 1–2 | alongside 4 |
| 6 Release | 2–3 + 14-day closed test | licence requests should be sent **now**, replies take weeks |

About 3–4 weeks of build work, plus Google's 14-day closed test for a new developer account.

## What I need from you

1. Approval of the design direction (or what to change).
2. Who holds the Play developer account and the signing key.
3. Whether to request permissions for the hadith translations and Hisn al-Muslim, or replace them with openly
   licensed text.
4. Which default reciter you want new users to hear first (I suggest Alafasy: exact timings, high quality).
