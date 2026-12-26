import { BookmarkIcon as Bookmark, DownloadIcon as Download, HeartIcon as Heart, SettingsIcon as Settings, InfoIcon as Info, WrapIcon as Sparkles } from '@/components/icons/AppIcons';
import { KitList, KitRow } from '@/components/KitRow';
import { PageHeader } from '@/components/PageHeader';
import type { UserSettings } from '@/hooks/useLocalStorage';

export function MyDeenPage({ settings }: { settings: UserSettings }) {
  const bookmarks = settings.bookmarkedVerses?.length ?? 0;
  const favourites = (settings.favoriteVerses?.length ?? 0) + (settings.favoriteSurahs?.length ?? 0) + (settings.favoriteHadiths?.length ?? 0);
  const rows = [
    { to: '/favorites', icon: Heart, title: 'Favourites', hint: favourites ? `${favourites} saved verses, surahs and hadith` : 'Verses, surahs and hadith you love' },
    { to: '/bookmarks', icon: Bookmark, title: 'Bookmarks', hint: bookmarks ? `${bookmarks} saved verses, in collections` : 'Saved verses, sorted into collections' },
    { to: '/wraps', icon: Sparkles, title: 'Your wraps', hint: 'Your month and year with the Quran' },
    { to: '/settings', icon: Download, title: 'Audio Downloads', hint: 'Quran audio on this phone' },
    { to: '/settings', icon: Settings, title: 'Settings', hint: 'Language, reading, audio, prayer' },
    { to: '/about', icon: Info, title: 'About My Deen Companion', hint: 'Credits, privacy and terms' },
  ];
  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title="My Deen" showSettings={false} />
      <div className="px-4">
        <p className="px-1 pb-1 text-sm text-muted-foreground">As-salamu alaykum, {settings.name}</p>
        <KitList>
          {rows.map((r) => <KitRow key={r.title} {...r} />)}
        </KitList>
      </div>
    </div>
  );
}
