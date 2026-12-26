import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, Heart, Layers, BookOpenText } from 'lucide-react';
import { QuranIcon, HadithIcon, PrayerIcon, QiblaIcon, SunriseIcon, CrescentIcon, TasbeehIcon } from '@/components/icons/IslamicIcons';
import { PageHeader } from '@/components/PageHeader';

const topics = [
  { to: '/quran', icon: QuranIcon, title: 'The Quran', hint: '114 surahs' },
  { to: '/juz', icon: Layers, title: 'Browse by Juz', hint: '30 parts' },
  { to: '/hadith', icon: HadithIcon, title: 'Hadith', hint: '23 topics and classic collections' },
  { to: '/duas', icon: SunriseIcon, title: 'Duas', hint: '132 chapters, Hisn al-Muslim' },
  { to: '/azkar', icon: SunriseIcon, title: 'Daily Azkar', hint: 'Morning and evening counter' },
  { to: '/azkar?type=evening', icon: CrescentIcon, title: 'Evening Azkar', hint: 'After Asr' },
  { to: '/tasbeeh', icon: TasbeehIcon, title: 'Tasbeeh', hint: 'Count your dhikr' },
  { to: '/prayer-times', icon: PrayerIcon, title: 'Prayer Times', hint: 'Adhan and countdown' },
  { to: '/qibla', icon: QiblaIcon, title: 'Qibla', hint: 'Find the direction' },
  { to: '/calendar', icon: Calendar, title: 'Islamic Calendar', hint: 'Hijri dates' },
  { to: '/favorites', icon: Heart, title: 'Favourites', hint: 'Saved surahs and hadith' },
  { to: '/about', icon: BookOpenText, title: 'About & Sources', hint: 'Credits and data' },
];

export function ExplorePage() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = topics.filter((t) => !q || t.title.toLowerCase().includes(q) || t.hint.toLowerCase().includes(q));

  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title="Explore" />
      <div className="px-4">
        <label className="search-field">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the app, e.g. hadith, qibla, azkar..."
            className="h-full w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            aria-label="Search topics"
          />
          <Search className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        </label>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {shown.map(({ to, icon: Icon, title, hint }) => (
            <Link key={to} to={to} className="card-premium flex items-center gap-3 p-3.5 transition-transform active:scale-[0.98]">
              <span className="icon-tile h-12 w-12 shrink-0 rounded-xl"><Icon className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" /></span>
              <span className="min-w-0">
                <span className="block text-[0.95rem] font-medium leading-snug text-foreground">{title}</span>
                <span className="block truncate text-xs text-muted-foreground">{hint}</span>
              </span>
            </Link>
          ))}
        </div>
        {shown.length === 0 && <p className="py-12 text-center text-muted-foreground">Nothing matches "{query}"</p>}
      </div>
    </div>
  );
}
