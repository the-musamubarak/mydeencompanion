# Word highlight: how it is checked

## Automatic checks

| Check | How | Result (21 Dec 2026) |
|---|---|---|
| The app plays the recording the timings were measured on | `node scripts/check-timings.mjs` | Pass, all 6 timed reciters |
| Timings fit inside each recording, in order | same script, 37 ayahs per reciter | Pass, 222 ayahs |
| First word starts when the voice starts | Decoded the audio, found where the voice begins and compared it with the timing for word 1 (20 ayahs × 6 reciters) | Median gap 0–60 ms for every reciter |
| Last word ends when the voice ends | same | Median gap 0–260 ms (timings end slightly early, so the last word stays lit a moment) |

Run the script before every release. `--all --reciter=husary` checks every ayah of one reciter (about 6,236 downloads, cached in `.timing-cache`).

## How the highlight is timed

- The audio position is read on every screen frame (about 60 times a second, not the browser's 4).
- Only the verse being recited re-renders; the rest of the page stays still.
- The highlight runs **60 ms ahead** of the audio clock. That covers the time to paint the frame and the ~40 ms by which the timings start after the voice.
- Users can move it from 200 ms later to 400 ms earlier: Reader settings → Highlight timing. Bluetooth earphones usually need +150 to +250 ms.
- Speed 0.5×–2× stays in sync. Timings are positions in the recording, so they need no speed correction; an older bug divided the estimate by the speed.
- Sudais has no published word timings, so his highlight is an estimate from letter counts. The reader settings say so.

## Listen and confirm (on a phone, with wired audio or the speaker)

These ayahs had a gap of more than 0.5 s between where the voice was detected and where the timings put the first or last word. The detector can be fooled by a breath, a soft opening or a quiet madd, so each one needs listening to. Mark each one: in step / early / late.

| Reciter | Ayah | What the measurement saw |
|---|---|---|
| Minshawi | 1:1 | First word timed 1.4 s after the first sound |
| Minshawi | 2:255 | First word timed 0.8 s after the first sound |
| Minshawi | 2:282, 85:16 | Last word ends 1.1–1.3 s before the voice does |
| Minshawi | 2:26 | Last word ends 2.2 s after the voice does |
| Husary | 27:63 | First word timed 1.0 s after the first sound |
| Husary | 36:1, 3:19 | Last word off by 1.2 s / 1.9 s |
| Ar-Rifai | 1:1, 112:1 | First word timed 0.9 s **before** the first sound |
| Ar-Rifai | 44:56 | Last word ends 4.9 s before the voice does |
| Alafasy | 3:19 | Last word ends 2.0 s before the voice does |
| Abdul Basit | 3:19 | Last word ends 1.0 s before the voice does |

Also check on a mid-range Android phone (about 2 GB RAM) in Surah Al-Baqarah, card view and page view: the highlight should move with no stutter.

If an ayah is really off, the fix goes into `public/timings/<reciter>/NNN.json` (fields: first word, end word, start ms, end ms), then re-run the script.
