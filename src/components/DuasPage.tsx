import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronRight } from 'lucide-react';
import { BookIcon as BookOpen, FamilyIcon, FoodIcon, HealthIcon, HomeIcon, MorningIcon, MosqueIcon, ProtectionIcon, RainIcon, RepeatIcon as Repeat, TravelIcon, type AppIcon } from '@/components/icons/AppIcons';
import { KitList, KitRow } from '@/components/KitRow';
import { PageHeader } from '@/components/PageHeader';
import { getHisn, type HisnLibrary } from '@/services/contentLibrary';
import { PrayerIcon } from '@/components/icons/IslamicIcons';

export const GROUP_ICONS: Record<string, AppIcon> = {
  daily: MorningIcon, prayer: PrayerIcon as unknown as AppIcon, home: HomeIcon, food: FoodIcon, travel: TravelIcon,
  hardship: ProtectionIcon, sickness: HealthIcon, family: FamilyIcon, nature: RainIcon, hajj: MosqueIcon,
};

export function DuasPage() {
  const [hisn, setHisn] = useState<HisnLibrary | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => { getHisn().then(setHisn).catch(() => setFailed(true)); }, []);

  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!hisn || q.length < 2) return [];
    return hisn.groups.flatMap((g) =>
      g.chapters
        .filter((c) => c.title.toLowerCase().includes(q) || c.items.some((i) => i.en.toLowerCase().includes(q) || i.tr?.toLowerCase().includes(q)))
        .map((c) => ({ chapter: c, group: g.name }))
    );
  }, [hisn, q]);

  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title="Duas" />
      <div className="space-y-3 px-4">
        <label className="search-field">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What do you want to pray for or express?"
            className="h-full w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            aria-label="Search duas"
          />
          <Search className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        </label>

        {q.length >= 2 ? (
          <ul className="divide-y divide-border" aria-live="polite">
            {results.map(({ chapter, group }) => (
              <li key={chapter.id}>
                <Link to={`/duas/${chapter.id}`} className="flex items-center gap-3 rounded-xl py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[1.02rem] text-foreground">{chapter.title}</span>
                    <span className="block text-sm text-muted-foreground">{group} · {chapter.items.length} {chapter.items.length === 1 ? 'dua' : 'duas'}</span>
                  </span>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
            {hisn && results.length === 0 && <p className="py-10 text-center text-muted-foreground">No duas match "{query}"</p>}
          </ul>
        ) : (
          <>
            {failed && <p className="card-premium p-4 text-sm text-muted-foreground">The duas could not be loaded. Close and reopen the app, then try again.</p>}
            <KitList label="Dua collections">
              <KitRow to="/azkar" icon={Repeat} title="Morning & Evening Azkar" hint="With a counter and daily reset" />
              {!hisn && !failed && Array.from({ length: 6 }).map((_, i) => <li key={i} className="my-3 h-12 animate-pulse rounded-xl bg-muted" aria-hidden="true" />)}
              {hisn?.groups.map((g) => (
                <KitRow
                  key={g.id}
                  to={`/duas/group/${g.id}`}
                  icon={GROUP_ICONS[g.id] ?? BookOpen}
                  title={g.name}
                  trailing={`${g.chapters.reduce((n, c) => n + c.items.length, 0)} duas`}
                />
              ))}
            </KitList>
            {hisn && <p className="px-1 pb-2 pt-1 text-xs leading-relaxed text-muted-foreground">Source: {hisn.source}.</p>}
          </>
        )}
      </div>
    </div>
  );
}
