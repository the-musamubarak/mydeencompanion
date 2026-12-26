import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { ArchBook } from '@/components/illustrations/ArchBook';
import { DeveloperCredit } from '@/components/DeveloperCredit';
import { APP_NAME } from '@/lib/appInfo';

interface WelcomeScreenProps {
  onComplete: (name: string) => void;
}

/**
 * First run, straight after the splash: one screen in the kit's style that welcomes the reader and asks their
 * name. The name is how the app greets them on Today, in Settings and in their monthly and yearly wraps.
 * The developer credit and the sadaqah jariyah request sit at the foot.
 */
export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [name, setName] = useState('');
  const trimmed = name.trim();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (trimmed) onComplete(trimmed);
  };

  return (
    <main className="flex min-h-screen flex-col bg-background px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.75rem,env(safe-area-inset-top))]">
      <form onSubmit={submit} className="mx-auto flex w-full max-w-sm flex-1 flex-col">
        <header className="text-center">
          <p lang="ar" className="font-quran text-[1.3rem] leading-[1.7] text-violet-deep">ٱلسَّلَامُ عَلَيْكُمْ</p>
          <h1 className="mt-0.5 text-[1.85rem] font-semibold leading-tight tracking-tight text-violet-deep">{APP_NAME}</h1>
          <p className="mx-auto mt-1.5 max-w-[17rem] text-[0.93rem] leading-relaxed text-muted-foreground">
            Read the Quran, keep your prayers and remember Allah, every day.
          </p>
        </header>

        <div className="kit-gradient relative mt-5 flex h-[13.5rem] items-end justify-center overflow-hidden rounded-[2rem] shadow-[0_24px_40px_-20px_rgba(103,44,188,.8)]">
          <span aria-hidden="true" className="absolute left-[14%] top-[14%] h-1 w-1 rounded-full bg-white/80" />
          <span aria-hidden="true" className="absolute right-[18%] top-[22%] h-1.5 w-1.5 rounded-full bg-white/70" />
          <span aria-hidden="true" className="absolute left-[26%] top-[44%] h-1 w-1 rounded-full bg-white/50" />
          <span aria-hidden="true" className="absolute right-[11%] top-[52%] h-1 w-1 rounded-full bg-white/60" />
          <ArchBook className="h-[12rem]" />
        </div>

        <label htmlFor="welcome-name" className="mt-6 block text-[1.05rem] font-semibold text-foreground">
          What should we call you?
        </label>
        <p id="welcome-name-hint" className="mt-1 text-[0.85rem] leading-relaxed text-muted-foreground">
          We’ll greet you by name each day and in your monthly and yearly wraps. It stays on this phone.
        </p>
        <input
          id="welcome-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          autoComplete="given-name"
          aria-describedby="welcome-name-hint"
          maxLength={40}
          enterKeyHint="go"
          className="mt-3 h-14 w-full rounded-2xl border border-border bg-card px-4 text-base text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:border-primary/60 focus:ring-4 focus:ring-primary/10"
        />
        <button
          type="submit"
          disabled={!trimmed}
          className="mt-3 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#F9B091] text-[1.05rem] font-semibold text-[#240F4F] shadow-[0_12px_24px_-12px_rgba(240,130,90,.9)] transition-[opacity,transform] active:scale-[0.99] disabled:opacity-50 disabled:shadow-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F9B091]/50"
        >
          Get started
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>

        <DeveloperCredit compact className="mt-auto pt-6" />
      </form>
    </main>
  );
}
