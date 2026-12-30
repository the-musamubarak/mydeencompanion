import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { ReactElement } from 'react';
import { defaultSettings } from '@/hooks/useLocalStorage';
import { GlobalAudioProvider } from '@/hooks/useGlobalAudio';
import { HomePage } from '@/components/HomePage';
import { ExplorePage } from '@/components/ExplorePage';
import { MyDeenPage } from '@/components/MyDeenPage';
import { BottomNav } from '@/components/BottomNav';
import { QuranListPage } from '@/components/QuranListPage';
import { JuzListPage } from '@/components/JuzListPage';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { PermissionsSetup } from '@/components/PermissionsSetup';
import { DuasPage } from '@/components/DuasPage';
import { DuaGroupPage } from '@/components/DuaGroupPage';
import { DuaChapterPage } from '@/components/DuaChapterPage';
import { HadithPage } from '@/components/HadithPage';
import { HadithTopicPage } from '@/components/HadithTopicPage';
import { FavoritesPage } from '@/components/FavoritesPage';
import { SettingsPage } from '@/components/SettingsPage';
import { BookmarksPage } from '@/components/BookmarksPage';
import { SplashScreen } from '@/components/SplashScreen';
import { AboutPage } from '@/components/AboutPage';

const stripMarkers = (html: string) => html.replace(/<!-- -->/g, '');
const settings = { ...defaultSettings, name: 'Musa', lastSurah: 28, lastVerse: 10 };
// Server rendering separates adjacent text nodes with comment markers; drop them so text reads as the user sees it.
const render = (ui: ReactElement, path = '/') =>
  stripMarkers(renderToString(
    <MemoryRouter initialEntries={[path]}>
      <GlobalAudioProvider repeatModeSetting={settings.audioRepeatMode}>{ui}</GlobalAudioProvider>
    </MemoryRouter>
  ));

describe('screens render without crashing', () => {
  it('Today shows the sky, where you left off with one-tap play, and the shortcuts', () => {
    const html = render(<HomePage settings={settings} />);
    expect(html).toMatch(/class="sky [^"]*sky-(fajr|sunrise|dhuhr|asr|maghrib|isha)/);
    expect(html).toContain('Continue reading');
    expect(html).toContain('Al-Qasas');
    expect(html).toContain('Ayah 10 of 88');
    expect(html).toContain('Play Al-Qasas from ayah 10');
    for (const s of ['Quran', 'Duas', 'Qibla', 'Tasbeeh']) expect(html).toContain(`>${s}<`);
  });

  it('Today offers a way in when nothing has been read yet', () => {
    const html = render(<HomePage settings={{ ...settings, lastSurah: null, lastVerse: null }} />);
    expect(html).toContain('Start reading');
    expect(html).toContain('Al-Fatihah');
  });

  it('bottom nav has the five tabs in order', () => {
    const html = render(<BottomNav darkMode={false} onToggleDarkMode={() => {}} />);
    const order = ['Home', 'Quran', 'Hadith', 'Duas', 'You'].map((l) => html.indexOf(`>${l}<`));
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('bottom nav steps aside inside a surah, where the player takes the bottom of the screen', () => {
    expect(render(<BottomNav darkMode={false} onToggleDarkMode={() => {}} />, '/quran/2')).not.toContain('Primary navigation');
  });

  it('Quran list has Surah | Juz tabs, search, play and favourite for each surah', () => {
    const html = render(<QuranListPage settings={settings} onUpdateSettings={() => {}} />, '/quran');
    expect(html).toContain('Search Surah');
    expect(html).toContain('role="tablist"');
    expect(html).toContain('Play Al-Fatihah');
    expect(html).toContain('Add Al-Fatihah to favourites');
    expect(html.match(/Play /g)!.length).toBeGreaterThanOrEqual(114);
  });

  it('Juz page, Explore and My Deen render', () => {
    expect(render(<JuzListPage settings={settings} onUpdateSettings={() => {}} />, '/juz')).toContain('Search by Juz number');
    expect(render(<ExplorePage />, '/explore')).toContain('Islamic Calendar');
    expect(render(<MyDeenPage settings={settings} />, '/my-deen')).toContain('Bookmarks');
  });

  it('welcome screen opens the app, credits the developer and asks for duʿā', () => {
    const html = render(<WelcomeScreen onComplete={() => {}} />);
    expect(html).toContain('My Deen Companion');
    expect(html).toContain('Get started');
    expect(html).toContain('Developed and maintained by');
    expect(html).toContain('Musa Mubarak Abdulaziz');
    expect(html).toContain('sadaqah jariyah');
  });

  it('first-run setup greets by name and asks for location and notifications, with reasons and a way to skip', () => {
    const html = render(<PermissionsSetup settings={{ ...settings, name: 'Musa Mubarak' }} onUpdateSettings={() => {}} onDone={() => {}} />);
    expect(html).toContain('Assalamu alaikum, Musa Mubarak');
    expect(html).toContain('Location');
    expect(html).toContain('Prayer times and the Qibla direction');
    expect(html).toContain('Notifications');
    expect(html).toContain('The adhan at each prayer');
    expect(html).toContain('Allow and continue');
    expect(html).toContain('Not now');
  });

  it('About explains the sadaqah jariyah and keeps the source credits', () => {
    const html = render(<AboutPage />, '/about');
    expect(html).toContain('A sadaqah jariyah');
    expect(html).toContain('please make duʿā for the developer');
    expect(html).toContain('Sahih Muslim 1631');
    expect(html).toContain('Musa Mubarak Abdulaziz');
    for (const credit of ['Tanzil', 'quran-align', 'Pickthall', 'everyayah.com', 'Hisn al-Muslim']) expect(html).toContain(credit);
  });

  it('new Duas and Hadith screens render their shells', () => {
    expect(render(<DuasPage />, '/duas')).toContain('What do you want to pray for or express?');
    expect(render(<DuasPage />, '/duas')).toContain('Morning &amp; Evening Azkar');
    expect(render(<DuaGroupPage />, '/duas/group/daily')).toContain('Duas');
    expect(render(<DuaChapterPage />, '/duas/27')).toContain('Duas');
    const hadith = render(<HadithPage settings={settings} onUpdateSettings={() => {}} />, '/hadith');
    expect(hadith).toContain('Essential Hadith');
    expect(hadith).toContain('Search hadith topics');
    expect(render(<HadithTopicPage settings={settings} onUpdateSettings={() => {}} />, '/hadith/faith')).toContain('Hadith');
  });

  it('Favourites and Settings render with the new layout', () => {
    const fav = render(<FavoritesPage settings={{ ...settings, favoriteSurahs: [1], favoriteHadiths: [1] }} onUpdateSettings={() => {}} />, '/favorites');
    expect(fav).toContain('Favourites');
    expect(fav).toContain('Al-Fatihah');
    const set = render(<SettingsPage settings={settings} onUpdateSettings={() => {}} />, '/settings');
    for (const label of ['General Settings', 'Reading Settings', 'Audio Settings', 'Prayer &amp; Reminders']) expect(set).toContain(label);
  });

  it('Bookmarks groups saved verses into collections', () => {
    const withMarks = {
      ...settings,
      bookmarkCollections: [{ id: 'daily', name: 'Daily' }],
      bookmarkedVerses: [
        { surahId: 18, verseNumber: 46, collection: 'daily' },
        { surahId: 2, verseNumber: 255 },
        { surahId: 36, verseNumber: 1, collection: 'gone' }, // a deleted collection counts as unsorted
      ],
    };
    const page = (path: string) =>
      render(
        <Routes>
          <Route path="/bookmarks" element={<BookmarksPage settings={withMarks} onUpdateSettings={() => {}} />} />
          <Route path="/bookmarks/:collectionId" element={<BookmarksPage settings={withMarks} onUpdateSettings={() => {}} />} />
        </Routes>,
        path
      );
    const list = page('/bookmarks');
    expect(list).toContain('Add new collection');
    expect(list).toMatch(/All bookmarks<\/span><span[^>]*>3 verses/);
    expect(list).toMatch(/Daily<\/span><span[^>]*>1 verse</);
    expect(list).toMatch(/Not in a collection<\/span><span[^>]*>2 verses/);

    const daily = page('/bookmarks/daily');
    expect(daily).toContain('Al-Kahf');
    expect(daily).toContain('href="/quran/18?ayah=46"');
    expect(daily).not.toContain('Al-Baqarah');
    expect(daily).toContain('Rename');

    const all = page('/bookmarks/all');
    expect(all.indexOf('Al-Baqarah')).toBeLessThan(all.indexOf('Al-Kahf')); // in mushaf order
  });

  it('Favourites lists single ayahs on their own tab, each opening at that ayah', () => {
    const html = render(
      <FavoritesPage settings={{ ...settings, favoriteVerses: [{ surahId: 18, verseNumber: 10 }, { surahId: 2, verseNumber: 255 }] }} onUpdateSettings={() => {}} />,
      '/favorites'
    );
    expect(html).toContain('Verses (2)');
    expect(html).toContain('href="/quran/2?ayah=255"');
    expect(html).toContain('href="/quran/18?ayah=10"');
    expect(html).toContain('Remove Al-Kahf ayah 10 from favourites');
  });

  it('the splash shows the name and the arch', () => {
    const html = renderToString(<SplashScreen />);
    expect(html).toContain('My Deen Companion');
    expect(html).toContain('splash-draw');
  });
});
