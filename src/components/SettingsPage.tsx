import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Moon, Sun, Type, Trash2, Info, Heart, Download, 
  ChevronRight, Volume2, Repeat, FileText, Shield, 
  BookOpen, Loader2, Check, Languages, Bell, Timer, Clock, Palette, BellRing, SunMoon, Contrast
} from 'lucide-react';
import { COLOR_THEMES } from '@/lib/themes';
import {
  requestNotificationPermission,
  sendTestNotification,
  getNotificationPermission,
} from '@/services/notifications';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserSettings, ThemeMode, READER_SIZE_BY_FONT } from '@/hooks/useLocalStorage';
import { resolveThemeMode } from '@/hooks/useAppearance';
import { reciters, surahList } from '@/services/quranService';
import { useOfflineAudio } from '@/hooks/useOfflineAudio';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Slider } from '@/components/ui/slider';

interface SettingsPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

export function SettingsPage({ settings, onUpdateSettings }: SettingsPageProps) {
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState({ current: 0, total: 0 });
  const { downloadSurah, state: offlineState } = useOfflineAudio();
  const [permission, setPermission] = useState<'granted' | 'denied' | 'prompt' | 'unsupported'>('prompt');

  useEffect(() => {
    getNotificationPermission().then(setPermission).catch(() => setPermission('unsupported'));
  }, []);

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const handleDownloadAllAudio = async () => {
    if (isDownloadingAll) return;
    
    const reciterId = settings.selectedReciter || 'alafasy';
    setIsDownloadingAll(true);
    setDownloadProgress({ current: 0, total: surahList.length });
    
    toast({
      title: "Downloading All Audio",
      description: "This may take a while. Please keep the app open."
    });
    
    for (let i = 0; i < surahList.length; i++) {
      const surah = surahList[i];
      setDownloadProgress({ current: i + 1, total: surahList.length });
      
      // Check if already downloaded
      const isDownloaded = offlineState.downloadedSurahs.some(
        s => s.surahNumber === surah.id && s.reciterId === reciterId
      );
      
      if (!isDownloaded) {
        const ayahUrls = Array.from({ length: surah.versesCount }, (_, idx) => ({
          ayahNumber: idx + 1,
          url: `https://everyayah.com/data/${reciters.find(r => r.id === reciterId)?.folder || 'Alafasy_128kbps'}/${surah.id.toString().padStart(3, '0')}${(idx + 1).toString().padStart(3, '0')}.mp3`
        }));
        
        await downloadSurah(surah.id, reciterId, ayahUrls);
      }
    }
    
    setIsDownloadingAll(false);
    toast({
      title: "Download Complete",
      description: "All surahs have been downloaded for offline listening."
    });
  };

  return (
    <div className="min-h-screen page-backdrop pb-28">
      {/* Header */}
      <div className="p-4 pt-8 border-b border-border">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Customize your experience</p>
      </div>

      <div className="p-4 space-y-4">
        {/* User Name */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold">
                {settings.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-medium text-foreground">{settings.name}</p>
              <p className="text-sm text-muted-foreground">Your name</p>
            </div>
          </div>
        </motion.div>

        {/* Favorites Link */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Link 
            to="/favorites"
            className="flex items-center justify-between p-4 rounded-2xl bg-card border border-border/70 shadow-card"
          >
            <div className="flex items-center gap-3">
              <Heart className="w-5 h-5 text-destructive" />
              <div>
                <p className="font-medium text-foreground">Favorites</p>
                <p className="text-sm text-muted-foreground">
                  {(settings.favoriteSurahs?.length || 0) + (settings.favoriteHadiths?.length || 0)} saved items
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </Link>
        </motion.div>


        {/* Hijri date adjustment */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.07 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="mb-3">
            <h3 className="font-semibold text-foreground">Hijri date</h3>
            <p className="text-sm text-muted-foreground">
              Shifts the Hijri date shown on Home and in the calendar, to match your local moon sighting.
            </p>
          </div>
          <div role="group" aria-label="Hijri date adjustment" className="grid grid-cols-5 gap-2">
            {[-2, -1, 0, 1, 2].map((d) => {
              const on = (settings.hijriAdjustment ?? 0) === d;
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onUpdateSettings({ ...settings, hijriAdjustment: d })}
                  className={cn(
                    'h-11 rounded-xl border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    on ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:bg-muted'
                  )}
                >
                  {d > 0 ? `+${d}` : d}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Days. 0 follows the Umm al-Qura calendar.</p>
        </motion.div>

        {/* Colour Theme */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center gap-3 mb-4">
            <Palette className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium text-foreground">Colour Theme</p>
              <p className="text-sm text-muted-foreground">Pick a palette you love</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {COLOR_THEMES.map((t) => {
              const active = (settings.colorTheme || 'emerald') === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateSettings({ ...settings, colorTheme: t.id })}
                  className={cn(
                    'relative rounded-xl p-2 border-2 transition-all text-center',
                    active ? 'border-primary shadow-md scale-[1.03]' : 'border-border hover:border-primary/40'
                  )}
                >
                  <div className={cn('h-10 rounded-lg mb-1.5', t.swatch)} />
                  <span className="text-xs font-medium text-foreground">{t.name}</span>
                  {active && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Notification status + test */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.09 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <BellRing className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Notifications</p>
                <p className="text-sm text-muted-foreground">
                  {permission === 'granted'
                    ? 'Enabled on this device'
                    : permission === 'denied'
                    ? 'Blocked — enable in system settings'
                    : permission === 'unsupported'
                    ? 'Not supported here'
                    : 'Not enabled yet'}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant={permission === 'granted' ? 'outline' : 'default'}
              className={permission === 'granted' ? '' : 'gradient-primary text-primary-foreground'}
              disabled={permission === 'denied' || permission === 'unsupported'}
              onClick={async () => {
                const ok = await sendTestNotification();
                setPermission(await getNotificationPermission());
                toast({
                  title: ok ? 'Test sent' : 'Permission needed',
                  description: ok ? 'You should see a notification shortly.' : 'Allow notifications to receive reminders.',
                });
              }}
            >
              {permission === 'granted' ? 'Send test' : 'Enable'}
            </Button>
          </div>
        </motion.div>

        {/* Appearance mode */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 rounded-card bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center gap-3 mb-4">
            <SunMoon className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium text-foreground">Appearance</p>
              <p className="text-sm text-muted-foreground">Light, dark, AMOLED, paper or follow the sun</p>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {([
              { id: 'auto', label: 'Auto', Icon: SunMoon, preview: 'bg-gradient-to-br from-amber-200 to-indigo-900' },
              { id: 'light', label: 'Light', Icon: Sun, preview: 'bg-white border border-border' },
              { id: 'dark', label: 'Dark', Icon: Moon, preview: 'bg-slate-800' },
              { id: 'amoled', label: 'AMOLED', Icon: Contrast, preview: 'bg-black border border-white/20' },
              { id: 'sepia', label: 'Paper', Icon: BookOpen, preview: 'bg-amber-100 border border-amber-300' },
            ] as { id: ThemeMode; label: string; Icon: typeof Sun; preview: string }[]).map(({ id, label, Icon, preview }) => {
              const active = resolveThemeMode(settings) === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onUpdateSettings({ ...settings, themeMode: id, darkMode: id === 'dark' || id === 'amoled' })
                  }
                  className={cn(
                    'rounded-xl p-2 border-2 transition-all flex flex-col items-center gap-1.5',
                    active ? 'border-primary shadow-md scale-[1.03]' : 'border-border hover:border-primary/40'
                  )}
                >
                  <div className={cn('w-full h-8 rounded-lg flex items-center justify-center', preview)}>
                    <Icon className={cn('w-4 h-4', id === 'light' || id === 'sepia' ? 'text-slate-700' : id === 'auto' ? 'text-white' : 'text-white')} />
                  </div>
                  <span className="text-[11px] font-medium text-foreground">{label}</span>
                </button>
              );
            })}
          </div>
          {resolveThemeMode(settings) === 'auto' && (
            <p className="text-xs text-muted-foreground mt-3">
              {settings.cachedLocation ? 'Switches to dark at sunset and light at sunrise for your location.' : 'Set your location in Prayer Times for exact sunrise/sunset; using 6:00–18:00 until then.'}
            </p>
          )}
        </motion.div>

        {/* Font Size */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center gap-3 mb-4">
            <Type className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Font Size</p>
              <p className="text-sm text-muted-foreground">Adjust Quran text size</p>
            </div>
          </div>
          <div className="flex gap-2">
            {(['small', 'medium', 'large'] as const).map((size) => (
              <Button
                key={size}
                variant={settings.fontSize === size ? 'default' : 'outline'}
                className={cn(
                  'min-w-[72px] flex-1',
                  settings.fontSize === size ? 'gradient-primary text-primary-foreground' : ''
                )}
                aria-pressed={settings.fontSize === size}
                onClick={() => onUpdateSettings({ ...settings, fontSize: size, readerSize: READER_SIZE_BY_FONT[size] })}
              >
                {size.charAt(0).toUpperCase() + size.slice(1)}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Transliteration Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.17 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Languages className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Show Transliteration</p>
                <p className="text-sm text-muted-foreground">Display pronunciation guide</p>
              </div>
            </div>
            <Switch
              checked={settings.showTransliteration ?? false}
              onCheckedChange={(checked) => {
                onUpdateSettings({ ...settings, showTransliteration: checked });
              }}
            />
          </div>
        </motion.div>

        {/* Audio Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center gap-3 mb-4">
            <Volume2 className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Audio Settings</p>
              <p className="text-sm text-muted-foreground">Reciter & playback options</p>
            </div>
          </div>
          
          {/* Default Reciter */}
          <div className="mb-4">
            <p className="text-sm text-muted-foreground mb-2">Default Reciter</p>
            <Select 
              value={settings.selectedReciter || 'alafasy'} 
              onValueChange={(value) => onUpdateSettings({ ...settings, selectedReciter: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Reciter" />
              </SelectTrigger>
              <SelectContent>
                {reciters.map((reciter) => (
                  <SelectItem key={reciter.id} value={reciter.id}>
                    <div className="flex flex-col">
                      <span>{reciter.name}</span>
                      <span className="text-xs text-muted-foreground font-amiri">{reciter.arabicName}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Repeat Mode */}
          <div>
            <p className="text-sm text-muted-foreground mb-2">After Surah Ends</p>
            <div className="flex gap-2 flex-wrap">
              {[
                { value: 'none', label: 'Stop' },
                { value: 'one', label: 'Repeat Ayah' },
                { value: 'surah', label: 'Repeat Surah' },
                { value: 'continuous', label: 'Next Surah' },
              ].map((mode) => (
                <Button
                  key={mode.value}
                  variant={settings.audioRepeatMode === mode.value ? 'default' : 'outline'}
                  size="sm"
                  className={cn(
                    settings.audioRepeatMode === mode.value && 'gradient-primary text-primary-foreground'
                  )}
                  onClick={() => onUpdateSettings({ ...settings, audioRepeatMode: mode.value as typeof settings.audioRepeatMode })}
                >
                  <Repeat className="w-4 h-4 mr-1" />
                  {mode.label}
                </Button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Notifications Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.21 }}
          className="pt-4"
        >
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            Notifications & Reminders
          </h2>
          <p className="text-sm text-muted-foreground">Stay connected with your daily worship</p>
        </motion.div>

        {/* Adhan Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Adhan Notifications</p>
                <p className="text-sm text-muted-foreground">Alert at prayer times</p>
              </div>
            </div>
            <Switch
              checked={settings.adhanNotificationsEnabled ?? true}
              onCheckedChange={(checked) => {
                onUpdateSettings({ ...settings, adhanNotificationsEnabled: checked });
                if (checked) requestNotificationPermission();
              }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Configure individual prayer Adhan on the Prayer Times page
          </p>
        </motion.div>

        {/* Azkar Reminders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.23 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Azkar Reminders</p>
                <p className="text-sm text-muted-foreground">Morning & Evening Adhkar</p>
              </div>
            </div>
            <Switch
              checked={settings.azkarReminderEnabled ?? true}
              onCheckedChange={(checked) => {
                onUpdateSettings({ ...settings, azkarReminderEnabled: checked });
                if (checked) requestNotificationPermission();
              }}
            />
          </div>
          
          {settings.azkarReminderEnabled && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Morning Azkar</span>
                <input
                  type="time"
                  value={settings.morningAzkarTime || '06:00'}
                  onChange={(e) => onUpdateSettings({ ...settings, morningAzkarTime: e.target.value })}
                  className="bg-muted border border-border rounded-md px-2 py-1 text-sm text-foreground"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Evening Azkar</span>
                <input
                  type="time"
                  value={settings.eveningAzkarTime || '18:00'}
                  onChange={(e) => onUpdateSettings({ ...settings, eveningAzkarTime: e.target.value })}
                  className="bg-muted border border-border rounded-md px-2 py-1 text-sm text-foreground"
                />
              </div>
            </div>
          )}
        </motion.div>

        {/* Quran Reading Reminder */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Quran Reading Reminder</p>
                <p className="text-sm text-muted-foreground">Daily reading motivation</p>
              </div>
            </div>
            <Switch
              checked={settings.quranReminderEnabled ?? true}
              onCheckedChange={(checked) => {
                onUpdateSettings({ ...settings, quranReminderEnabled: checked });
                if (checked) requestNotificationPermission();
              }}
            />
          </div>
          
          {settings.quranReminderEnabled && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Reminder Time</span>
              <input
                type="time"
                value={settings.quranReminderTime || '20:00'}
                onChange={(e) => onUpdateSettings({ ...settings, quranReminderTime: e.target.value })}
                className="bg-muted border border-border rounded-md px-2 py-1 text-sm text-foreground"
              />
            </div>
          )}
        </motion.div>

        {/* Tasbeeh Reminders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Timer className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Tasbeeh Reminders</p>
                <p className="text-sm text-muted-foreground">Random dhikr notifications</p>
              </div>
            </div>
            <Switch
              checked={settings.tasbeehReminderEnabled ?? false}
              onCheckedChange={(checked) => {
                onUpdateSettings({ ...settings, tasbeehReminderEnabled: checked });
                if (checked) requestNotificationPermission();
              }}
            />
          </div>
          
          {settings.tasbeehReminderEnabled && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Interval</span>
                <span className="text-sm font-medium text-foreground">
                  {settings.tasbeehReminderInterval || 30} minutes
                </span>
              </div>
              <Slider
                value={[settings.tasbeehReminderInterval || 30]}
                onValueChange={([value]) => onUpdateSettings({ ...settings, tasbeehReminderInterval: value })}
                min={5}
                max={120}
                step={5}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                You'll receive random tasbeeh like SubhanAllah, Alhamdulillah, Astaghfirullah
              </p>
            </div>
          )}
        </motion.div>

        {/* Download All Audio */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center gap-3 mb-4">
            <Download className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Download All Audio</p>
              <p className="text-sm text-muted-foreground">
                {offlineState.downloadedSurahs.length} surahs downloaded
              </p>
            </div>
          </div>
          
          {isDownloadingAll ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Downloading...</span>
                <span className="text-foreground">{downloadProgress.current}/{downloadProgress.total}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all"
                  style={{ width: `${(downloadProgress.current / downloadProgress.total) * 100}%` }}
                />
              </div>
            </div>
          ) : (
            <Button
              onClick={handleDownloadAllAudio}
              variant="outline"
              className="w-full"
              disabled={isDownloadingAll}
            >
              {offlineState.downloadedSurahs.length === 114 ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  All Downloaded
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Download All ({settings.selectedReciter || 'alafasy'})
                </>
              )}
            </Button>
          )}
        </motion.div>

        {/* Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <div className="flex items-center gap-3 mb-4">
            <Info className="w-5 h-5 text-muted-foreground" />
            <p className="font-medium text-foreground">Your Statistics</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-muted">
              <p className="text-2xl font-bold text-foreground">
                {settings.bookmarkedVerses?.length || 0}
              </p>
              <p className="text-sm text-muted-foreground">Bookmarked Verses</p>
            </div>
            <div className="p-3 rounded-lg bg-muted">
              <p className="text-2xl font-bold text-foreground">
                {Object.values(settings.tasbeehCounts || {}).reduce((a, b) => a + b, 0)}
              </p>
              <p className="text-sm text-muted-foreground">Total Tasbeeh</p>
            </div>
          </div>
        </motion.div>

        {/* Legal Links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="space-y-2"
        >
          <Link 
            to="/about"
            className="flex items-center justify-between w-full p-4 rounded-2xl bg-card border border-border/70 shadow-card text-left"
          >
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-foreground">About Us</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </Link>
          
          <Link 
            to="/privacy"
            className="flex items-center justify-between w-full p-4 rounded-2xl bg-card border border-border/70 shadow-card text-left"
          >
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-foreground">Privacy Policy</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </Link>
          
          <Link 
            to="/terms"
            className="flex items-center justify-between w-full p-4 rounded-2xl bg-card border border-border/70 shadow-card text-left"
          >
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-foreground">Terms of Use</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </Link>
        </motion.div>

        {/* Clear Data */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            variant="destructive"
            className="w-full gap-2"
            onClick={handleClearData}
          >
            <Trash2 className="w-4 h-4" />
            Clear All Data
          </Button>
        </motion.div>

        {/* App Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="text-center pt-6"
        >
          <p className="text-muted-foreground text-sm">My Deen Companion</p>
          <p className="text-muted-foreground text-xs mt-1">Version 1.0.0</p>
          <p className="font-amiri text-primary mt-4 text-lg">
            بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
          </p>
        </motion.div>
      </div>
    </div>
  );
}
