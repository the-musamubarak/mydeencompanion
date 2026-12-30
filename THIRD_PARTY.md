# What the MIT licence covers

The [MIT licence](LICENSE) covers the code written for this app: the screens, services, build scripts, tests and Android code.

It does **not** cover the content below. That stays under its owners' terms, so check them before you reuse it.

| Files | Content | Terms |
|---|---|---|
| `scripts/source/words/quran-morphology.txt`, and the grammar, dictionary forms and roots in `src/data/words` | Quranic Arabic Corpus 0.4 by Kais Dukes, as revised in [quran-morphology](https://github.com/mustafa0x/quran-morphology) | [GNU GPL version 3](LICENSES/GPL-3.0.txt), with credit and a link to [corpus.quran.com](https://corpus.quran.com) |
| `scripts/source/words/quran-com-words.json`, and the English word meanings in `src/data/words` | Quran.com | No licence stated; ask Quran.com |
| `src/data/quran`, `scripts/source/tanzil-uthmani.json` | Arabic text from the [Tanzil Project](https://tanzil.net) | CC BY 3.0, text unchanged |
| Tajweed colours in `src/data/quran`, `scripts/source/quranws-*` | Quranpedia | CC BY 4.0 |
| `public/timings` | [quran-align](https://github.com/cpfair/quran-align) by Collin Fair | CC BY 4.0 |
| `public/translations` | [QuranEnc.com](https://quranenc.com) | Text unchanged, source and version shown, kept up to date |
| `public/hadeethenc` | [HadeethEnc.com](https://hadeethenc.com) | Text unchanged, source shown, kept up to date |
| `public/hadith`, `public/duas`, and the hadith, dua and azkar text in `src/data` | Their authors, translators and publishers | See [DATA_SOURCES.md](DATA_SOURCES.md) |
| `public/audio` | Adhan recordings | Belong to their reciters and publishers; source not yet recorded |
| `design`, and the app name and icon | My Deen Companion brand | Not licensed for reuse |

The Pickthall translation (1930) is in the public domain. Fonts are under the SIL Open Font License, and npm packages keep their own licences.

## If you share a build of the app

A build combines the MIT code with the GPL grammar data. MIT allows that, but the GPL may then apply to the build as a whole, so keep its source code available and keep these notices. To avoid the GPL, leave out the grammar data.

This is a summary, not legal advice.
