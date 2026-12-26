# My Deen Companion — Audit (21 Dec 2026)

Stack: React 18 + Vite + Tailwind/shadcn, wrapped as an Android app with Capacitor 8. Audited by reading the code,
running the test suite (31 of 32 pass; the one failure is a 5-second timeout on a slow machine, not a logic error),
probing every reciter's audio URL, and running the app at phone size (375×812).

Severity: **P0** = broken for users today · **P1** = hurts trust or ratings · **P2** = polish for "premium".

---

## 1. Word highlighter and audio

| # | Sev | Finding | Evidence | Fix |
|---|---|---|---|---|
| A1 | **P0** | **3 of 7 reciters play no audio.** Husary, Minshawi and Hani Ar-Rifai stream from `verses.quran.com/...`, which returns **404** for all three. The error is swallowed (`console.error`), so the user just sees the player stop. | `src/services/quranService.ts` `getAudioUrl` → `verses.quran.com/Husary/mp3/002255.mp3` = 404; same for `Minshawy_Mujawwad`, `Hani_Rifai`. EveryAyah serves all three (200). | Stream from EveryAyah for every reciter (the files I compared for Alafasy and Abdul Basit are byte-identical on both hosts, so nothing is lost). Show a toast and "retry" when audio fails. |
| A2 | **P0** | **Offline downloads are never played.** `getOfflineAudioUrl` exists in `useOfflineAudio.ts` but nothing calls it; `playAyahInternal` always streams. A user who downloaded a surah gets silence offline. Downloads also use the broken URL from A1 in the reader. | `grep getOfflineAudioUrl src` → only its definition. | In `playAyahInternal`, look up the IndexedDB blob first, fall back to the stream. |
| A3 | P1 | **Timing files vs recordings.** Timings were measured on EveryAyah `Husary_64kbps` and `Abdul_Basit_Murattal_64kbps`; the app plays the 128/192 kbps files. Same recitation, but different encodes can shift by tens of ms. | `public/timings/index.json` vs `reciters[].folder` | Point those two reciters at the exact folders the timings came from, or verify offsets by ear on 5 ayahs each. |
| A4 | P1 | **Highlight lags slightly on phones.** No allowance for Android WebView audio output latency (typically 40–150 ms), plus a 150 ms colour fade on each word. | `VerseCard.tsx` `wordClass` (`transition-colors duration-150`); no latency offset in `activeSegmentWordIndex`. | Add a small look-ahead (≈80 ms, tunable in Settings → Audio "Highlight offset"), and drop the fade-in so the word lights instantly. |
| A5 | P1 | **Whole reader re-renders ~30×/second while playing.** `audioState.currentTime` lives in the global context, so `SurahReader` (and the global player) re-render on every tick; on Al-Baqarah that is 286 `VerseCard` props checks per frame. Causes jank and battery drain on low-end Android. | `useGlobalAudio.tsx` `publish()` → `setState` | Keep the position in a ref/subscribable store; only the active verse subscribes. |
| A6 | P2 | Sudais has no exact timings (falls back to the letter-count estimate) and the user is not told. | README "Known limits" | Label reciters with a "word-by-word" badge, or default users to one that has it. |
| A7 | P2 | Mushaf (page) view highlights the verse only, not the word. | `SurahReader.tsx` mushaf branch | Reuse the word renderer there. |
| A8 | P2 | `recitationFraction` divides lead/tail by playback speed, but `audio.currentTime` is already media time, so the estimate drifts at 0.5×/2×. Only affects reciters without timings. | `readerText.ts` | Remove the `/ speed`. |

What is already good: timings ship offline, the 30 Hz clock, the ۞ phantom-word fix, per-ayah validation that rejects
mismatched timings, and the exact Arabic→transliteration letter map. The engine is sound; the problems are around it.

## 2. Prayer times

| # | Sev | Finding | Evidence | Fix |
|---|---|---|---|---|
| P1 | **P0** | **Countdown on the Prayer Times page is wrong when the phone's time zone differs from the location's.** With the location set to Makkah and the phone on Lagos time, Prayer Times said "Dhuhr 12:19 PM, **4h 15m** remaining" while Home said "**in 2h 14m**". Home is right. Travellers, VPN users and anyone who picks a city manually hit this. | Reproduced in the app. `getNextPrayer` compares the AlAdhan wall-clock string with the device clock. | Use real `Date` objects everywhere (the `adhan` library already returns them) and format in the location's time zone. |
| P2 | **P0** | **Two different engines give two different times.** Prayer Times uses the AlAdhan web API; Home, notifications and widgets use the on-device `adhan` library. They differed by a minute in my test (12:19 vs 12:20) and can differ more with high-latitude rules. The adhan notification can fire at a different minute from the time on screen. | `PrayerTimesPage.tsx` `fetchPrayerTimes` vs `services/notifications.ts` `getPrayerTimesForDay` | Use one engine (on-device `adhan`, which also works offline) for every screen, notification and widget. |
| P3 | **P1** | **No Asr madhab (Hanafi/Shafi'i) setting.** Hanafi Asr is 45–80 min later; it is the majority practice in South Asia, Turkey and much of Central Asia. Also no high-latitude rule and no per-prayer ± minute adjustments to match the local mosque. These are the top requests in prayer-app reviews. | No `Madhab` anywhere in `src`. | Add Madhab, high-latitude rule and per-prayer offsets to the Prayer settings sheet. |
| P4 | P1 | Countdown on Prayer Times updates once a minute and shows "Tomorrow" after Isha instead of a time; the list goes stale after midnight until reopened. | `setInterval(..., 60000)`, `getNextPrayer` | Tick every second like Home; roll to tomorrow's Fajr. |
| P5 | P1 | Notifications are scheduled only 3 days ahead and refreshed on app open; if the app is not opened for 3 days, adhans stop. | `DAYS_AHEAD = 3` | Raise to the OS limit and add a daily background reschedule (WorkManager) or reschedule from the boot receiver. |
| P6 | P1 | `USE_EXACT_ALARM` in the manifest. Google Play only allows it for alarm-clock / calendar apps and may reject the build. | `AndroidManifest.xml:55` | Remove it; keep `SCHEDULE_EXACT_ALARM` and ask the user to allow "Alarms & reminders". |

## 3. UI — what stops it looking "world-class"

Seen at phone size:

| # | Sev | Finding | Fix |
|---|---|---|---|
| U1 | **P1** | **Edge-to-edge is broken.** `index.html` has no `viewport-fit=cover`, so every `env(safe-area-inset-*)` in the app is 0. Target SDK 36 (Android 15+) forces edge-to-edge: headers will sit under the status bar and the bottom nav under the gesture bar. | Add `viewport-fit=cover`, add `@capacitor/status-bar`, set status-bar colour per screen. |
| U2 | P1 | **Brand is inconsistent.** Splash and onboarding are emerald, README says Teal & Cream, notification colour is sage `#5C7860`, Android background is cream, and there are 8 themes. The launcher icon has the words "My Deen Companion" printed inside it (unreadable at icon size; Play's icon guidelines advise against text). | Pick one signature palette, redraw the icon as a single symbol, align splash, notification and Play listing. |
| U3 | P1 | **Onboarding is three flows in a row**: 3 intro slides → name screen → a 7-step tutorial → then a "1 Day Streak!" pop-up on first open. That's 12 taps before the app is usable. | One 3-screen flow: value → location + notifications permission → done. Celebrate streaks from day 2 or 3. |
| U4 | P1 | **Prayer Times screen** asks for location on open and shows a red "Location Error" toast over the header straight away; the toast stays even after a location exists. The settings block on the dark screen is near-invisible (low contrast text). The screen is dark while every other screen is light. | Ask with an explanation card first; fix contrast; make the "night sky" a hero header, not the whole page — or carry it through as a deliberate brand moment. |
| U5 | P1 | **Home is a wall of identical tiles.** 9 same-size mint tiles, an orphan "Islamic Calendar" tile, and duplicates of the bottom nav (The Quran, Explore). Next prayer is a small row. | Lead with a large live next-prayer card (countdown ring, all five times in a strip), then "Continue reading", then 4 colour-coded shortcuts. Remove nav duplicates. |
| U6 | P1 | **Reader has little room to read.** Surah hero card + reciter picker + bismillah + toggles + mini-player + bottom nav leave roughly a third of the screen for verses. | Collapse the hero on scroll, hide the bottom nav in the reader, move reciter/toggles into the settings sheet, float a compact player. |
| U7 | P2 | Word highlight is a pale `bg-primary/20` box — hard to see in sunlight. | Solid gold/primary pill with white text, or an underline bar that slides between words. |
| U8 | P2 | Explore subtitles truncate ("23 topics a...", "Count your ..."); all icons share one tint. | Two-line subtitles; one accent colour per section (Quran, Hadith, Duas, Prayer...) used consistently across Home, Explore and headers. |
| U9 | P2 | Qibla, Calendar and Azkar still use the old layouts (README says so). | Bring them onto the new card system. |
| U10 | P2 | No skeleton loaders, few haptics, no empty states with illustrations in Favourites/Bookmarks. | Add them — these are cheap and read as "premium". |

## 4. Play Store readiness

| Sev | Item |
|---|---|
| **P0** | Licences: hadith English translations and Hisn al-Muslim text are flagged "CHECK" in `DATA_SOURCES.md`; recitation audio terms unverified. Play removes apps over copyright complaints. |
| P1 | `versionCode 1`, `minifyEnabled false`, no release signing config in `build.gradle`. |
| P1 | `USE_EXACT_ALARM` (see P6). |
| P1 | The Prayer Times page uses the web `Notification` API to ask permission; on Android it should go through `LocalNotifications.requestPermissions()` (Android 13+ `POST_NOTIFICATIONS`). |
| P2 | Ship the developer name, privacy policy URL and data-safety answers to match the in-app Privacy page (location is used; nothing is sent to a server except AlAdhan and Nominatim lookups — say so). |
| P2 | Remove leftover `console.log` and the `lovable-tagger` dev dependency before release. |

## Suggested order of work

1. **Fix what is broken (P0):** audio host for 3 reciters, offline playback, one prayer-time engine with correct time zones.
2. **Accuracy features:** Asr madhab, high-latitude rule, per-prayer offsets, highlight latency offset + instant highlight, render performance.
3. **Premium UI pass:** one brand palette and new icon, edge-to-edge, short onboarding, new Home and Prayer Times, roomier reader, vivid highlight.
4. **Release prep:** licences, signing, versioning, permissions, store listing.
