import { lazy, Suspense, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useAppearance } from "@/hooks/useAppearance";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { AppTutorial } from "@/components/AppTutorial";
import { BottomNav } from "@/components/BottomNav";
import { HomePage } from "@/components/HomePage";
import { GlobalAudioPlayer } from "@/components/GlobalAudioPlayer";
import { GlobalAudioProvider } from "@/hooks/useGlobalAudio";
import { useUserSettings, defaultSettings } from "@/hooks/useLocalStorage";
import { useAzkarAutoReset } from "@/hooks/useAzkarReset";
import { useNotificationScheduler } from "@/hooks/useNotificationScheduler";
import NotFound from "./pages/NotFound";

// Route-level code splitting: each page loads on first visit
const QuranListPage = lazy(() => import("@/components/QuranListPage").then(m => ({ default: m.QuranListPage })));
const JuzListPage = lazy(() => import("@/components/JuzListPage").then(m => ({ default: m.JuzListPage })));
const SurahReader = lazy(() => import("@/components/SurahReader").then(m => ({ default: m.SurahReader })));
const AzkarPage = lazy(() => import("@/components/AzkarPage").then(m => ({ default: m.AzkarPage })));
const TasbeehPage = lazy(() => import("@/components/TasbeehPage").then(m => ({ default: m.TasbeehPage })));
const SettingsPage = lazy(() => import("@/components/SettingsPage").then(m => ({ default: m.SettingsPage })));
const HadithPage = lazy(() => import("@/components/HadithPage").then(m => ({ default: m.HadithPage })));
const FavoritesPage = lazy(() => import("@/components/FavoritesPage").then(m => ({ default: m.FavoritesPage })));
const PrayerTimesPage = lazy(() => import("@/components/PrayerTimesPage").then(m => ({ default: m.PrayerTimesPage })));
const QiblaPage = lazy(() => import("@/components/QiblaPage").then(m => ({ default: m.QiblaPage })));
const IslamicCalendarPage = lazy(() => import("@/components/IslamicCalendarPage").then(m => ({ default: m.IslamicCalendarPage })));
const AboutPage = lazy(() => import("@/components/AboutPage").then(m => ({ default: m.AboutPage })));
const PrivacyPolicyPage = lazy(() => import("@/components/PrivacyPolicyPage").then(m => ({ default: m.PrivacyPolicyPage })));
const TermsOfUsePage = lazy(() => import("@/components/TermsOfUsePage").then(m => ({ default: m.TermsOfUsePage })));

const PageFallback = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="w-14 h-14 rounded-full gradient-primary animate-pulse" />
  </div>
);

// Smooth fade/slide when navigating between pages (keyed by route, no exit delay)
function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 10 }}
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

  // Show welcome screen for new users
  if (!settings.name) {
    return (
      <WelcomeScreen
        onComplete={(name) => setSettings({ ...settings, name })}
      />
    );
  }

  // Show tutorial for first-time users after entering name
  if (!settings.hasCompletedTutorial) {
    return (
      <AppTutorial
        onComplete={() => setSettings({ ...settings, hasCompletedTutorial: true })}
      />
    );
  }

  return (
    <BrowserRouter>
      <GlobalAudioProvider repeatModeSetting={settings.audioRepeatMode}>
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
              path="/hadith"
              element={<HadithPage settings={settings} onUpdateSettings={setSettings} />}
            />
            <Route
              path="/tasbeeh"
              element={<TasbeehPage settings={settings} onUpdateSettings={setSettings} />}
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
