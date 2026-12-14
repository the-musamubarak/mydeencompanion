import { motion } from 'framer-motion';
import { ArrowLeft, Mail, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function AboutPage() {
  return (
    <div className="min-h-screen page-backdrop pb-28">
      {/* Header */}
      <div className="p-4 pt-8 border-b border-border">
        <div className="flex items-center gap-3">
          <Link to="/settings">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">About Us</h1>
            <p className="text-muted-foreground">Learn more about this app</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Icon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex justify-center"
        >
          <div className="w-24 h-24 rounded-2xl gradient-primary flex items-center justify-center gold-glow">
            <span className="text-4xl font-amiri text-primary-foreground">قرآن</span>
          </div>
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <p className="text-foreground leading-relaxed">
            This Quran application was developed <span className="font-semibold text-primary">fisabilillah</span>, purely for the sake of Allah with the intention of making the Qur'an more accessible, beautiful, and easy to engage with for everyone.
          </p>

          <p className="text-foreground leading-relaxed">
            My goal is to provide a calm and user-friendly experience that helps users read, listen to, and reflect on the words of Allah anytime and anywhere. Every feature in this app was built with sincerity, care, and respect for the Qur'an, hoping it becomes a means of reward (sadaqah jariyah) for all who benefit from it.
          </p>

          <p className="text-foreground leading-relaxed">
            We pray that Allah accepts this effort, forgives our shortcomings, and makes this app a source of guidance, peace, and remembrance for its users.
          </p>
        </motion.div>

        {/* Contact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <p className="text-muted-foreground mb-3">
            For suggestions, corrections, or enquiries, please feel free to contact us at:
          </p>
          <a 
            href="mailto:themusamubarak.dev@gmail.com"
            className="flex items-center gap-2 text-primary font-medium hover:underline"
          >
            <Mail className="w-5 h-5" />
            themusamubarak.dev@gmail.com
          </a>
        </motion.div>

        {/* Closing */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center space-y-4 pt-4"
        >
          <div className="flex items-center justify-center gap-2 text-foreground">
            <span>May Allah reward everyone who uses, shares, and supports this app.</span>
          </div>
          <p className="font-amiri text-2xl text-primary">آمين</p>
          <p className="font-amiri text-lg text-primary">Ameen</p>
        </motion.div>

        {/* Data sources and licences (attribution required by the licences) */}
        <section aria-labelledby="sources-heading" className="rounded-3xl border border-border/70 bg-card p-5 shadow-card">
          <h2 id="sources-heading" className="text-xl text-foreground">
            Sources and credits
          </h2>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="font-semibold text-foreground">Arabic text</dt>
              <dd className="text-muted-foreground">
                Tanzil Quran Text, © 2007–2021 Tanzil Project, licensed CC BY 3.0. This text may not be modified.{' '}
                <a className="text-primary underline underline-offset-2" href="https://tanzil.net" target="_blank" rel="noopener noreferrer">
                  tanzil.net
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Tajweed colours</dt>
              <dd className="text-muted-foreground">
                Rule annotations from @quran.ws/tajwid-annotations, © 2026 Quranpedia, licensed CC BY 4.0, applied to the
                text above. Silent letters are derived from the spelling.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Transliteration</dt>
              <dd className="text-muted-foreground">
                Generated by this app from the Arabic text, using the Latin letters ā ī ū ʾ ʿ ḥ ṣ ḍ ṭ ẓ. It is an
                automatic study aid and may contain mistakes.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">English translation</dt>
              <dd className="text-muted-foreground">
                The Meaning of the Glorious Koran by Marmaduke Pickthall (1930), in the public domain.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Recitation audio</dt>
              <dd className="text-muted-foreground">Streamed from everyayah.com. Each reciter is credited in the reciter list.</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Fonts</dt>
              <dd className="text-muted-foreground">Amiri, Amiri Quran, DM Sans and DM Serif Display, under the SIL Open Font License.</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-muted-foreground">
            Tajweed colours and transliteration are aids for study. They do not replace learning recitation from a qualified teacher.
          </p>
        </section>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center pt-6"
        >
          <div className="flex items-center justify-center gap-1 text-muted-foreground text-sm">
            <span>Built with</span>
            <Heart className="w-4 h-4 text-destructive fill-destructive" />
            <span>for the Ummah</span>
          </div>
          <p className="font-amiri text-primary mt-4 text-lg">
            بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
          </p>
        </motion.div>
      </div>
    </div>
  );
}
