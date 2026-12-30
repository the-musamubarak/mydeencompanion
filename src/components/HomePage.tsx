import { effectiveStreak } from '@/services/activity';
import { Link } from 'react-router-dom';
import { Loader2, Pause, Play } from 'lucide-react';
import { CalendarIcon, ClockIcon, CompassIcon, DuasIcon, ReadIcon } from '@/components/icons/AppIcons';
import { OpenBook } from '@/components/illustrations/OpenBook';
import { QuranIcon, HadithIcon, TasbeehIcon } from '@/components/icons/IslamicIcons';
import { WrapInvite } from '@/components/wrap/WrapInvite';
import { DailyWidget } from '@/components/DailyWidget';
import { GoalRing } from '@/components/GoalRing';
import { SkyHero } from '@/components/sky/SkyHero';
import { StreakCelebration, useStreakCelebration } from '@/components/StreakCelebration';
import { surahList } from '@/services/quranService';
import { useGlobalAudio } from '@/hooks/useGlobalAudio';
import { UserSettings } from '@/hooks/useLocalStorage';
import { cn } from '@/lib/utils';

interface HomePageProps {
  settings: UserSettings;
}

type IconType = React.ComponentType<{ className?: string; strokeWidth?: string | number; 'aria-hidden'?: boolean | 'true' | 'false' }>;

const shortcuts: { to: string; icon: IconType; title: string; tone: string }[] = [
  { to: '/quran', icon: QuranIcon, title: 'Quran', tone: 'tile-lapis' },
  { to: '/duas', icon: DuasIcon, title: 'Duas', tone: 'tile-turq' },
  { to: '/qibla', icon: CompassIcon, title: 'Qibla', tone: 'tile-saff' },
  { to: '/tasbeeh', icon: TasbeehIcon, title: 'Tasbeeh', tone: 'tile-rose' },
];

const more: { to: string; icon: IconType; title: string }[] = [
  { to: '/prayer-times', icon: ClockIcon, title: 'Prayer times' },
  { to: '/hadith', icon: HadithIcon, title: 'Hadith' },
  { to: '/calendar', icon: CalendarIcon, title: 'Calendar' },
];

export function HomePage({ settings }: HomePageProps) {
  const lastSurah = settings.lastSurah ? surahList.find((s) => s.id === settings.lastSurah) : null;
  const resume = lastSurah ?? surahList[0];
  const resumeVerse = lastSurah ? settings.lastVerse || 1 : 1;
  const progress = Math.min(1, resumeVerse / resume.versesCount);

  const audio = useGlobalAudio();
  const playingHere = audio.state.currentSurah === resume.id && audio.state.currentAyah !== null;
  const togglePlay = () => {
    if (playingHere) audio.togglePlay();
    else void audio.playAyah(resume.id, resumeVerse, resume.name, resume.versesCount, settings.selectedReciter || 'alafasy');
  };

  // The streak note waits until there is a streak worth marking
  const { showCelebration, closeCelebration, streak } = useStreakCelebration(
    effectiveStreak(settings, new Date()),
    settings.lastReadDate || null
  );

  return (
    <div className="min-h-screen bg-background pb-28">
      {showCelebration && streak >= 3 && <StreakCelebration streak={streak} onClose={closeCelebration} />}

      <SkyHero settings={settings} />

      <main className="relative z-10 -mt-8 px-4">
        {/* Continue reading: the kit's "Last read" card, with one-tap play */}
        <section className="kit-gradient relative overflow-hidden rounded-[1.25rem] p-5 shadow-[0_18px_34px_-16px_rgba(103,44,188,.7)]" aria-label="Continue reading">
          <OpenBook className="pointer-events-none absolute -bottom-3 -right-4 h-[7.5rem] w-auto opacity-95" />
          <Link to={lastSurah ? `/quran/${resume.id}?ayah=${resumeVerse}` : `/quran/${resume.id}`} className="relative block max-w-[62%] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <span className="flex items-center gap-1.5 text-[0.8rem] font-medium text-white/90">
              <ReadIcon className="h-4 w-4" weight="fill" aria-hidden="true" />
              {lastSurah ? 'Last read' : 'Start reading'}
            </span>
            <span className="mt-4 block truncate text-[1.25rem] font-semibold">{resume.name}</span>
            <span className="block text-[0.8rem] text-white/90">
              Ayah {resumeVerse} of {resume.versesCount}
            </span>
          </Link>
          <div className="relative mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playingHere && audio.state.isPlaying ? `Pause ${resume.name}` : `Play ${resume.name} from ayah ${resumeVerse}`}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#672CBC] shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#9055FF]"
            >
              {playingHere && audio.state.isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : playingHere && audio.state.isPlaying ? (
                <Pause className="h-5 w-5" fill="currentColor" aria-hidden="true" />
              ) : (
                <Play className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden="true" />
              )}
            </button>
            <div className="h-1.5 w-[40%] overflow-hidden rounded-full bg-white/30" aria-hidden="true">
              <div className="h-full rounded-full bg-white" style={{ width: `${Math.max(progress * 100, 3)}%` }} />
            </div>
          </div>
        </section>

        <div className="mt-4 empty:hidden"><WrapInvite settings={settings} /></div>

        {/* Shortcuts */}
        <nav className="mx-1 mt-6 grid grid-cols-4 gap-2 text-center" aria-label="Shortcuts">
          {shortcuts.map(({ to, icon: Icon, title, tone }) => (
            <Link key={to} to={to} className="group flex flex-col items-center gap-2 rounded-2xl py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className={cn('tile transition-transform group-active:scale-95', tone)}>
                <Icon className="h-[26px] w-[26px]" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="text-[0.8rem] font-medium text-foreground">{title}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {more.map(({ to, icon: Icon, title }) => (
            <Link
              key={to}
              to={to}
              className="inline-flex h-11 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-card px-2 text-[0.8rem] font-medium text-foreground"
            >
              <Icon className="hidden h-4 w-4 shrink-0 text-lapis min-[380px]:block" strokeWidth={1.8} aria-hidden="true" />
              {title}
            </Link>
          ))}
        </div>

        <div className="mx-1 mt-6">
          <DailyWidget type="verse" variant="open" translationId={settings.translationId} />
        </div>

        <div className="mt-6">
          <GoalRing settings={settings} />
        </div>
      </main>
    </div>
  );
}
