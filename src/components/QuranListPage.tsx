import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Heart, Play, Pause, Loader2, Target, Star } from 'lucide-react';
import { surahList } from '@/services/quranService';
import { UserSettings } from '@/hooks/useLocalStorage';
import { ReadingGoals } from '@/components/ReadingGoals';
import { PageHeader } from '@/components/PageHeader';
import { QuranTabs } from '@/components/QuranTabs';
import { useGlobalAudio } from '@/hooks/useGlobalAudio';
import { cn } from '@/lib/utils';

interface QuranListPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

export function QuranListPage({ settings, onUpdateSettings }: QuranListPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showGoals, setShowGoals] = useState(false);
  const audio = useGlobalAudio();

  const q = searchQuery.trim().toLowerCase();
  const filteredSurahs = surahList.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.englishName.toLowerCase().includes(q) ||
      s.arabicName.includes(searchQuery.trim()) ||
      String(s.id) === q
  );

  const favourites = settings.favoriteSurahs ?? [];
  const isBookmarked = (id: number) => settings.bookmarkedVerses.some((b) => b.surahId === id);

  const toggleFavourite = (id: number) =>
    onUpdateSettings({
      ...settings,
      favoriteSurahs: favourites.includes(id) ? favourites.filter((f) => f !== id) : [...favourites, id],
    });

  const playSurah = (id: number) => {
    const s = surahList.find((x) => x.id === id);
    if (!s) return;
    if (audio.state.currentSurah === id && audio.state.currentAyah) audio.togglePlay();
    else void audio.playAyah(id, 1, s.name, s.versesCount, settings.selectedReciter || 'alafasy');
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader
        title="The Quran"
        actions={
          <button
            type="button"
            onClick={() => setShowGoals((v) => !v)}
            aria-pressed={showGoals}
            aria-label="Daily reading goal"
            className={cn('flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', showGoals ? 'bg-accent text-primary' : 'text-primary')}
          >
            <Target className="h-6 w-6" />
          </button>
        }
      />

      <div className="space-y-4 px-4">
        <label className="search-field">
          <input
            type="text"
            placeholder="Search Surah, number, or name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-full w-full bg-transparent text-[0.95rem] outline-none placeholder:text-muted-foreground"
            aria-label="Search surah"
          />
          <Search className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        </label>

        <QuranTabs active="surah" />

        {showGoals && (
          <div className="card-premium p-4">
            <ReadingGoals settings={settings} onUpdateSettings={onUpdateSettings} />
          </div>
        )}

        <ul className="divide-y divide-border">
          {filteredSurahs.map((surah) => {
            const current = audio.state.currentSurah === surah.id && !!audio.state.currentAyah;
            const playing = current && audio.state.isPlaying;
            const loading = current && audio.state.isLoading;
            const fav = favourites.includes(surah.id);
            return (
              <li key={surah.id} className="flex items-center gap-1 py-1 [content-visibility:auto] [contain-intrinsic-size:auto_68px]">
                <Link to={`/quran/${surah.id}`} className="flex min-w-0 flex-1 items-center gap-3.5 rounded-xl py-2.5 pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="star-number shrink-0" aria-hidden="true">{surah.id}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 truncate text-[1rem] font-medium text-foreground">
                      {surah.name}
                      {isBookmarked(surah.id) && <Star className="h-3.5 w-3.5 shrink-0 text-saffron-ink" fill="currentColor" aria-label="Has a bookmark" />}
                    </span>
                    <span className="block truncate text-[0.7rem] font-medium uppercase tracking-wide text-muted-foreground">
                      {surah.revelationType} • {surah.versesCount} verses
                    </span>
                  </span>
                  <span className="font-quran text-[1.35rem] text-violet-deep" lang="ar">{surah.arabicName}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => playSurah(surah.id)}
                  aria-label={playing ? `Pause ${surah.name}` : `Play ${surah.name}`}
                  className="grid h-11 w-10 shrink-0 place-items-center rounded-full text-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : playing ? <Pause className="h-5 w-5" fill="currentColor" /> : <Play className="h-5 w-5" fill="currentColor" />}
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavourite(surah.id)}
                  aria-pressed={fav}
                  aria-label={fav ? `Remove ${surah.name} from favourites` : `Add ${surah.name} to favourites`}
                  className="grid h-11 w-10 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Heart className={cn('h-5 w-5', fav && 'text-destructive')} fill={fav ? 'currentColor' : 'none'} strokeWidth={1.7} />
                </button>
              </li>
            );
          })}
        </ul>
        {filteredSurahs.length === 0 && <p className="py-12 text-center text-muted-foreground">No surahs found</p>}
      </div>
    </div>
  );
}
