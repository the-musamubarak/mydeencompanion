# Inputs for `scripts/build-quran-data.mjs`

| File | What it is | Licence |
|---|---|---|
| `tanzil-uthmani.json` | Arabic text shown in the app: Tanzil Uthmani, taken from the `text_uthmani` column of the `nafiskabbo/quran-dataset` database, which imports it from Tanzil | CC BY 3.0 (Tanzil Project). Verbatim only; credit and link to tanzil.net |
| `en-pickthall.json` | English translation: Marmaduke Pickthall, 1930 (`eng-mohammedmarmadu` in `fawazahmed0/quran-api`, which lists tanzil.net as its source) | Public domain (translator died 1936) |
| `quranws-annotations.json` | Tajweed rule spans (`@quran.ws/tajwid-annotations` 0.1.0) | CC BY 4.0, (c) 2026 Quranpedia (`quranws-annotations.LICENSE.txt`) |
| `quranws-uthmani-hafs.json` | The text those spans were measured against (`quran-ws/quran-tajweed`, `editions/`) | CC BY 4.0 per the repository. **Its upstream provenance is recorded as unverified**, so it is used only to align offsets and is never displayed |

Notes on the Tanzil copy:

- It is not byte-compared with tanzil.net (not reachable from where it was built). Check it against the official download before a public release.
- That copy attaches the Bismillah to the first verse of each surah (a separate line in Tanzil's own layout). The script removes it by matching base letters, because two copies (surahs 95 and 97) carry a stray shadda on its first letter.
- After ignoring spacing and spelling conventions, 6,183 of 6,236 verses match the annotation edition letter for letter. The other 53 were sampled and differ in conventions (for example the small ya in prophets' names); they have not all been reviewed.

The script transfers each tajweed annotation onto the displayed text and keeps it only if the base letters under the span are identical in both texts.

Regenerate: `npm run data:build`. Add `-- --report=<file>` with any independent transliteration file (same shape as quran-json's `quran_transliteration.json`) to print a consistency check.
