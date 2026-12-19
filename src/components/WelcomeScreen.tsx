import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { QuranStandArt, BeadsArt, MosqueNightArt } from '@/components/illustrations/Illustrations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface WelcomeScreenProps {
  onComplete: (name: string) => void;
}

const slides = [
  { Art: QuranStandArt, title: 'Stay Connected with Allah', body: 'Read, remember, and grow in your faith every day.' },
  { Art: BeadsArt, title: 'Daily Guidance at Your Fingertips', body: 'Azkar, prayer times, tasbeeh and more, all in one place.' },
  { Art: MosqueNightArt, title: 'A More Meaningful Muslim Life', body: 'Build good habits and strengthen your connection.' },
];

type Stage = 'splash' | 'tour' | 'name';

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [stage, setStage] = useState<Stage>('splash');
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');

  useEffect(() => {
    if (stage !== 'splash') return;
    const t = setTimeout(() => setStage('tour'), 2200);
    return () => clearTimeout(t);
  }, [stage]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) onComplete(name.trim());
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <AnimatePresence mode="wait">
        {stage === 'splash' && (
          <motion.div
            key="splash"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="gradient-hero geo-pattern fixed inset-0 z-10 flex flex-col items-center justify-center text-white"
          >
            <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }}>
              <img
                src="/app-icon.png"
                alt="My Deen Companion"
                className="h-28 w-28 rounded-[1.75rem] object-cover shadow-[0_18px_30px_rgba(0,0,0,0.35)]"
              />
            </motion.div>
            <motion.h1 initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }} className="mt-7 text-center font-display text-4xl leading-[1.1] text-white">
              My Deen<br />Companion
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-3 text-sm text-white/80">
              Your faith, your daily companion.
            </motion.p>
            <div className="absolute bottom-16 h-1 w-28 overflow-hidden rounded-full bg-white/15">
              <motion.div className="h-full rounded-full gradient-gold-rich" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2, ease: 'easeInOut' }} />
            </div>
          </motion.div>
        )}

        {stage === 'tour' && (
          <motion.div key="tour" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="page-backdrop flex min-h-screen flex-col px-6 pb-8 pt-14">
            <div className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 36 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -36 }}
                  transition={{ duration: 0.3 }}
                  className="mx-auto flex max-w-sm flex-col items-center text-center"
                >
                  <h1 className="font-display text-[2rem] leading-tight text-foreground">{slides[step].title}</h1>
                  <p className="mt-3 max-w-[16rem] text-[0.95rem] leading-relaxed text-muted-foreground">{slides[step].body}</p>
                  <div className="relative mt-8 flex h-[19rem] w-full items-end justify-center">
                    <div className="absolute inset-x-6 bottom-4 top-4 rounded-[50%_50%_2rem_2rem] bg-gradient-to-b from-mint to-mint/30" aria-hidden="true" />
                    {(() => { const A = slides[step].Art; return <A className="relative h-full w-full drop-shadow-[0_18px_22px_rgba(4,70,74,0.18)]" />; })()}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mx-auto mb-5 flex gap-2" role="presentation">
              {slides.map((_, i) => (
                <span key={i} className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-6 bg-primary' : 'w-2 bg-primary/25'}`} />
              ))}
            </div>

            <div className="mx-auto w-full max-w-sm space-y-2">
              <Button onClick={() => (step < slides.length - 1 ? setStep(step + 1) : setStage('name'))} className="h-14 w-full gap-2 rounded-full gradient-primary text-base font-semibold shadow-elevated hover:opacity-95">
                {step < slides.length - 1 ? 'Next' : 'Get Started'}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="ghost" onClick={() => setStage('name')} className="h-11 w-full rounded-full text-muted-foreground">
                Skip
              </Button>
            </div>
          </motion.div>
        )}

        {stage === 'name' && (
          <motion.div
            key="name"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="page-backdrop flex min-h-screen flex-col px-5 pt-[max(2.5rem,env(safe-area-inset-top))]"
          >
            <form
              onSubmit={submit}
              className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center pb-10"
            >
              <img
                src="/app-icon.png"
                alt="My Deen Companion"
                className="mx-auto mb-5 h-16 w-16 rounded-2xl object-cover shadow-card"
              />

              <div className="text-center">
                <p className="text-sm font-medium text-primary">Welcome to</p>
                <h1 className="mt-1 font-display text-3xl leading-tight text-foreground">
                  My Deen Companion
                </h1>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  Let us personalise your experience. What should we call you?
                </p>
              </div>

              <div className="mt-8 space-y-3">
                <label htmlFor="welcome-name" className="block text-sm font-medium text-foreground">
                  Your name
                </label>
                <Input
                  id="welcome-name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-14 rounded-2xl border-border bg-card text-base"
                  autoComplete="name"
                  autoFocus
                />
                <Button
                  type="submit"
                  disabled={!name.trim()}
                  className="h-14 w-full rounded-2xl gradient-primary text-base font-semibold shadow-elevated"
                >
                  Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>

              <p className="mt-8 text-center text-xs text-muted-foreground/80">
                Developed &amp; maintained by <span className="font-semibold text-primary">Musa Mubarak Abdulaziz</span>
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
