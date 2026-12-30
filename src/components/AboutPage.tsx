import { TRANSLATIONS } from '@/services/translations';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, ExternalLink, FileText, Globe, Mail, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { ArchBook } from '@/components/illustrations/ArchBook';
import { DeveloperCredit } from '@/components/DeveloperCredit';
import { APP_NAME, APP_VERSION, BISMILLAH, DEVELOPER_EMAIL, DEVELOPER_NAME, DEVELOPER_SITE } from '@/lib/appInfo';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-background pb-28">
      <PageHeader title="About" back showSettings={false} />

      <div className="space-y-5 px-4">
        {/* Who we are, in the kit's violet card */}
        <section className="kit-gradient relative overflow-hidden rounded-[1.5rem] px-5 pb-5 pt-6 shadow-[0_18px_34px_-16px_rgba(103,44,188,.7)]">
          <ArchBook className="pointer-events-none absolute -bottom-4 -right-3 h-[10.5rem] opacity-95" />
          <p lang="ar" dir="rtl" className="relative mb-3 text-center font-quran text-[1.45rem] leading-[1.8] text-white">{BISMILLAH}</p>
          <div className="relative max-w-[62%]">
            
            <h2 className="mt-1 text-[1.45rem] font-semibold leading-tight">{APP_NAME}</h2>
            <p className="mt-1.5 text-[0.88rem] leading-relaxed text-white/90">Quran, prayer and remembrance, every day.</p>
            <p className="mt-3 inline-block rounded-full bg-white/20 px-3 py-1 text-[0.75rem] font-medium">Version {APP_VERSION} · Free</p>
          </div>
        </section>

        <DeveloperCredit />

        {/* The developer */}
        <section aria-labelledby="dev-heading" className="card-premium p-5">
          <h2 id="dev-heading" className="text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Developed and maintained by</h2>
          <p className="mt-2 text-[1.2rem] font-semibold text-foreground">{DEVELOPER_NAME}</p>
          <p className="text-[0.85rem] text-muted-foreground">Design, development and upkeep</p>
          <a
            href={DEVELOPER_SITE}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center gap-3 rounded-xl bg-lapis-soft px-4 py-3 text-[0.9rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Globe className="h-5 w-5 shrink-0 text-lapis" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-foreground">Portfolio</span>
              <span className="block break-all text-lapis">themusamubarak.name.ng</span>
            </span>
            <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </a>
          <a
            href={`mailto:${DEVELOPER_EMAIL}`}
            className="mt-2 flex items-center gap-3 rounded-xl bg-muted px-4 py-3 text-[0.9rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Mail className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block font-medium text-foreground">Suggestions and corrections</span>
              <span className="block break-all text-muted-foreground">{DEVELOPER_EMAIL}</span>
            </span>
          </a>
        </section>

        {/* Intention */}
        <section aria-labelledby="niyyah-heading" className="px-1">
          <h2 id="niyyah-heading" className="text-[1.05rem] font-semibold text-foreground">Why this app exists</h2>
          <p className="mt-2 text-[0.93rem] leading-relaxed text-foreground/90">
            It was made <span className="font-semibold text-violet-deep">fī sabīlillāh</span>, for the sake of Allah, to make the
            Quran easier to read, hear and reflect on, anywhere and at any time.
          </p>
          <p className="mt-2 text-[0.93rem] leading-relaxed text-foreground/90">
            We ask Allah to accept it, to forgive its shortcomings, and to make it a source of guidance, peace and remembrance for
            everyone who uses it.
          </p>
        </section>

        {/* Sources: folded so the page stays short; the licences require these credits */}
        <details className="group card-premium overflow-hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            <span>
              <span id="sources-heading" className="block text-[1.05rem] font-semibold text-foreground">Sources and credits</span>
              <span className="block text-[0.82rem] text-muted-foreground">Quran text, translations, audio, hadith, duas, fonts</span>
            </span>
            <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="border-t border-border px-5 pb-5">
          <dl className="mt-1 divide-y divide-border text-[0.88rem]">
            <div className="py-3">
              <dt className="font-medium text-foreground">Arabic text</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                Tanzil Quran Text, © 2007–2021 Tanzil Project, licensed CC BY 3.0. This text may not be modified.{' '}
                <a className="text-primary underline underline-offset-2" href="https://tanzil.net" target="_blank" rel="noopener noreferrer">
                  tanzil.net
                </a>
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-medium text-foreground">Tajweed colours</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                Rule annotations from @quran.ws/tajwid-annotations, © 2026 Quranpedia, licensed CC BY 4.0, applied to the
                text above. Silent letters are derived from the spelling.
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-medium text-foreground">Hadith by topic</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                Sahih al-Bukhari, Sahih Muslim, an-Nawawi’s Forty Hadith and the Forty Hadith Qudsi, compiled by hadith-api (Fawaz Ahmed).
                Bukhari hadith carry their standard numbers; Muslim hadith are cited by book. English translations belong to their
                translators and publishers. The selection by topic is automatic and may not suit every reader, so please check a
                hadith against its source before relying on it.{' '}
                <a href="https://github.com/fawazahmed0/hadith-api" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
                  github.com/fawazahmed0/hadith-api
                </a>
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-medium text-foreground">Duas</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                Hisn al-Muslim (Fortress of the Muslim) by Sa’id bin ʿAli al-Qahtani, using the text published at hisnmuslim.com. Grouped
                into sections by this app; transliteration comes from the source.
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-medium text-foreground">Word-by-word highlighting</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                Word timings from quran-align by Collin Fair, licensed CC BY 4.0, reformatted into per-surah files with no
                values changed.{' '}
                <a href="https://github.com/cpfair/quran-align" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
                  github.com/cpfair/quran-align
                </a>
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-medium text-foreground">Word meanings and grammar</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                Word meanings and single-word recordings from Quran.com. Grammar, dictionary forms and roots from the Quranic Arabic
                Corpus by Kais Dukes (version 0.4, GNU General Public License), as revised in the quran-morphology project.{' '}
                <a href="https://corpus.quran.com" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
                  corpus.quran.com
                </a>
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-medium text-foreground">Transliteration</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                Generated by this app from the Arabic text, using the Latin letters ā ī ū ʾ ʿ ḥ ṣ ḍ ṭ ẓ. It is an
                automatic study aid and may contain mistakes.
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-medium text-foreground">Translations of the Quran</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                From the Encyclopedia of the Noble Quran, unchanged:
                <ul className="my-1 list-disc pl-5">
                  {TRANSLATIONS.filter((t) => t.version).map((t) => <li key={t.id}>{t.language}: {t.translator}, version {t.version}</li>)}
                </ul>
                <a href="https://quranenc.com" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">QuranEnc.com</a>
                <span className="mt-1.5 block">
                  Also The Meaning of the Glorious Koran by Marmaduke Pickthall (1930), in the public domain.
                </span>
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-medium text-foreground">Explained hadith</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                Hadith, translations, explanations and grades from the Encyclopedia of Translated Prophetic Hadiths, unchanged.{' '}
                <a href="https://hadeethenc.com" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">HadeethEnc.com</a>
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-medium text-foreground">Recitation audio</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">Streamed from everyayah.com. Each reciter is credited in the reciter list.</dd>
            </div>
            <div className="py-3">
              <dt className="font-medium text-foreground">Interface design</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                The look is adapted from the free “Quran App Concept” community kit on Figma; the sky arc, player and word highlight are this app’s own.
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-medium text-foreground">Fonts</dt>
              <dd className="mt-0.5 leading-relaxed text-muted-foreground">Poppins, Amiri and Amiri Quran, under the SIL Open Font License.</dd>
            </div>
          </dl>
            <p className="mt-2 text-[0.8rem] leading-relaxed text-muted-foreground">
              Tajweed colours and transliteration are aids for study. They do not replace learning recitation from a qualified teacher.
            </p>
          </div>
        </details>

        <ul className="divide-y divide-border px-1">
          {[
            { to: '/privacy', icon: ShieldCheck, label: 'Privacy policy' },
            { to: '/terms', icon: FileText, label: 'Terms of use' },
          ].map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <Link to={to} className="flex items-center gap-3 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                <Icon className="h-5 w-5 text-lapis" aria-hidden="true" />
                <span className="flex-1 text-[0.95rem] text-foreground">{label}</span>
                <ChevronRight className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>

        <footer className="pb-2 pt-4 text-center">
          <p className="text-[0.9rem] text-foreground">May Allah reward everyone who uses and shares this app.</p>
          <p lang="ar" className="mt-1 font-quran text-[1.5rem] leading-[1.8] text-violet-deep">آمِين</p>
          <p className="mt-2 text-[0.75rem] text-muted-foreground">{APP_NAME} {APP_VERSION} · by {DEVELOPER_NAME}</p>
        </footer>
      </div>
    </div>
  );
}
