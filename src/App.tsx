import { ShareSheetHost } from "@/components/ShareSheet";
import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useAppearance } from "@/hooks/useAppearance";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { ActivityTracker } from "@/components/ActivityTracker";
import { BackButtonHandler } from "@/components/BackButtonHandler";
import { PermissionsSetup } from "@/components/PermissionsSetup";
import { BottomNav } from "@/components/BottomNav";
import { HomePage } from "@/components/HomePage";
import { GlobalAudioPlayer } from "@/components/GlobalAudioPlayer";
import { GlobalAudioProvider } from "@/hooks/useGlobalAudio";
import { useUserSettings, defaultSettings } from "@/hooks/useLocalStorage";
import { useAzkarAutoReset } from "@/hooks/useAzkarReset";
import { useNotificationScheduler } from "@/hooks/useNotificationScheduler";
import NotFound from "./pages/NotFound";

// Route-level code splitting: each page is its own file, fetched on first visit or once the app is idle (preloadPages)
const pages = {
  QuranListPage: () => import("@/components/QuranListPage"),
  JuzListPage: () => import("@/components/JuzListPage"),
  SurahReader: () => import("@/components/SurahReader"),
  ExplorePage: () => import("@/components/ExplorePage"),
  MyDeenPage: () => import("@/components/MyDeenPage"),
  DuasPage: () => import("@/components/DuasPage"),
  DuaGroupPage: () => import("@/components/DuaGroupPage"),
  DuaChapterPage: () => import("@/components/DuaChapterPage"),
  AzkarPage: () => import("@/components/AzkarPage"),
  TasbeehPage: () => import("@/components/TasbeehPage"),
  SettingsPage: () => import("@/components/SettingsPage"),
  HadithTopicPage: () => import("@/components/HadithTopicPage"),
  HadithPage: () => import("@/components/HadithPage"),
  ExplainedHadithPage: () => import("@/components/ExplainedHadithPage"),
  ExplainedHadithDetail: () => import("@/components/ExplainedHadithDetail"),
  WrapStory: () => import("@/components/wrap/WrapStory"),
  WrapsPage: () => import("@/components/wrap/WrapsPage"),
  BookmarksPage: () => import("@/components/BookmarksPage"),
  FavoritesPage: () => import("@/components/FavoritesPage"),
  PrayerTimesPage: () => import("@/components/PrayerTimesPage"),
  QiblaPage: () => import("@/components/QiblaPage"),
  IslamicCalendarPage: () => import("@/components/IslamicCalendarPage"),
  AboutPage: () => import("@/components/AboutPage"),
  PrivacyPolicyPage: () => import("@/components/PrivacyPolicyPage"),
  TermsOfUsePage: () => import("@/components/TermsOfUsePage"),
};
const QuranListPage = lazy(() => pages.QuranListPage().then(m => ({ default: m.QuranListPage })));
const JuzListPage = lazy(() => pages.JuzListPage().then(m => ({ default: m.JuzListPage })));
const SurahReader = lazy(() => pages.SurahReader().then(m => ({ default: m.SurahReader })));
const ExplorePage = lazy(() => pages.ExplorePage().then(m => ({ default: m.ExplorePage })));
const MyDeenPage = lazy(() => pages.MyDeenPage().then(m => ({ default: m.MyDeenPage })));
const DuasPage = lazy(() => pages.DuasPage().then(m => ({ default: m.DuasPage })));
const DuaGroupPage = lazy(() => pages.DuaGroupPage().then(m => ({ default: m.DuaGroupPage })));
const DuaChapterPage = lazy(() => pages.DuaChapterPage().then(m => ({ default: m.DuaChapterPage })));
const AzkarPage = lazy(() => pages.AzkarPage().then(m => ({ default: m.AzkarPage })));
const TasbeehPage = lazy(() => pages.TasbeehPage().then(m => ({ default: m.TasbeehPage })));
const SettingsPage = lazy(() => pages.SettingsPage().then(m => ({ default: m.SettingsPage })));
const HadithTopicPage = lazy(() => pages.HadithTopicPage().then(m => ({ default: m.HadithTopicPage })));
const HadithPage = lazy(() => pages.HadithPage().then(m => ({ default: m.HadithPage })));
const ExplainedHadithPage = lazy(() => pages.ExplainedHadithPage().then(m => ({ default: m.ExplainedHadithPage })));
const ExplainedHadithDetail = lazy(() => pages.ExplainedHadithDetail().then(m => ({ default: m.ExplainedHadithDetail })));
const WrapStory = lazy(() => pages.WrapStory().then(m => ({ default: m.WrapStory })));
const WrapsPage = lazy(() => pages.WrapsPage().then(m => ({ default: m.WrapsPage })));
const BookmarksPage = lazy(() => pages.BookmarksPage().then(m => ({ default: m.BookmarksPage })));
const FavoritesPage = lazy(() => pages.FavoritesPage().then(m => ({ default: m.FavoritesPage })));
const PrayerTimesPage = lazy(() => pages.PrayerTimesPage().then(m => ({ default: m.PrayerTimesPage })));
const QiblaPage = lazy(() => pages.QiblaPage().then(m => ({ default: m.QiblaPage })));
const IslamicCalendarPage = lazy(() => pages.IslamicCalendarPage().then(m => ({ default: m.IslamicCalendarPage })));
const AboutPage = lazy(() => pages.AboutPage().then(m => ({ default: m.AboutPage })));
const PrivacyPolicyPage = lazy(() => pages.PrivacyPolicyPage().then(m => ({ default: m.PrivacyPolicyPage })));
const TermsOfUsePage = lazy(() => pages.TermsOfUsePage().then(m => ({ default: m.TermsOfUsePage })));

// Fetch the pages one by one after launch, so opening one never waits on a blank screen
async function preloadPages() {
  for (const load of Object.values(pages)) await load().catch(() => {});
}

const PageFallback = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="w-14 h-14 rounded-full gradient-primary animate-pulse" />
  </div>
);

// A light rise when opening a page. Going back shows the previous page at once, and a page never starts
// invisible: fading up from nothing read as a white flash.
function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const goingBack = useNavigationType() === 'POP';
  return (
    <motion.div
      key={pathname}
      initial={goingBack ? false : { opacity: 0.6, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

const queryClient = new QueryClient();

function AppContent() {
  const [settings, setSettings] = useUserSettings();

  // Auto-reset azkar counters at appropriate times
  useAzkarAutoReset(settings, setSettings);

  // One scheduler for adhan, azkar, Quran and tasbeeh notifications (native + web)
  useNotificationScheduler(settings);

  // Dark / AMOLED / Sepia / Auto + colour theme, applied before paint
  const isDark = useAppearance(settings);

  useEffect(() => {
    const t = window.setTimeout(() => void preloadPages(), 2500); // after the splash
    return () => window.clearTimeout(t);
  }, []);

  // Show welcome screen for new users
  if (!settings.name) {
    return (
      <WelcomeScreen
        onComplete={(name) => setSettings({ ...settings, name })}
      />
    );
  }

  // First run, after the name: location and notification permissions, so prayer times and reminders are right
  if (!settings.hasCompletedTutorial) {
    return (
      <PermissionsSetup
        settings={settings}
        onUpdateSettings={setSettings}
        onDone={() => setSettings((prev) => ({ ...prev, hasCompletedTutorial: true }))}
      />
    );
  }

  return (
    // startTransition keeps the current page on screen until the next one is ready to draw
    <BrowserRouter future={{ v7_startTransition: true }}>
      <GlobalAudioProvider repeatModeSetting={settings.audioRepeatMode}>
        <ActivityTracker onUpdate={setSettings} />
        <BackButtonHandler />
        <ShareSheetHost />
        <div className="min-h-screen bg-background">
          <Suspense fallback={<PageFallback />}>
          <main className="app-shell">
            <PageTransition>
            <Routes>
            <Route path="/" element={<HomePage settings={settings} />} />
            <Route
              path="/quran"
              element={<QuranListPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/quran/:surahId"
              element={<SurahReader settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/juz"
              element={<JuzListPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/azkar"
              element={<AzkarPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/hadith/explained"
              element={<ExplainedHadithPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/hadith/explained/topic/:topicId"
              element={<ExplainedHadithPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/hadith/explained/:hadithId"
              element={<ExplainedHadithDetail settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/hadith/:topicId"
              element={<HadithTopicPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/hadith"
              element={<HadithPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/tasbeeh"
              element={<TasbeehPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route path="/wraps" element={<WrapsPage settings={settings} />} />
            <Route path="/wrap/:periodId" element={<WrapStory settings={settings} onUpdateSettings={setSettings} />} />
            <Route
              path="/bookmarks"
              element={<BookmarksPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/bookmarks/:collectionId"
              element={<BookmarksPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/favorites"
              element={<FavoritesPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/prayer-times"
              element={<PrayerTimesPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/qibla"
              element={<QiblaPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/calendar"
              element={<IslamicCalendarPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/duas" element={<DuasPage />} />
            <Route path="/duas/group/:groupId" element={<DuaGroupPage />} />
            <Route path="/duas/:chapterId" element={<DuaChapterPage />} />
            <Route path="/my-deen" element={<MyDeenPage settings={settings} />} />
            <Route
              path="/settings"
              element={<SettingsPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsOfUsePage />} />
            <Route path="*" element={<NotFound />} />
            </Routes>
            </PageTransition>
          </main>
          </Suspense>
          <GlobalAudioPlayer />
          <BottomNav
            darkMode={isDark}
            onToggleDarkMode={() =>
              setSettings({ ...settings, darkMode: !isDark, themeMode: isDark ? 'light' : 'dark' })
            }
          />
        </div>
      </GlobalAudioProvider>
    </BrowserRouter>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AppContent />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
