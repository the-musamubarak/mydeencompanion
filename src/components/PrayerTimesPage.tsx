import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Bell, BellOff, CloudSun, Clock, RefreshCw, MapPinOff, Loader2, Volume2, VolumeX, Minus, Plus } from 'lucide-react';
import { CrescentIcon, SunriseIcon, SunIcon, SunsetIcon } from '@/components/icons/IslamicIcons';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { UserSettings } from '@/hooks/useLocalStorage';
import { useNow } from '@/hooks/useNow';
import { cn } from '@/lib/utils';
import { formatHijri, toHijri } from '@/lib/hijri';
import { SkyArc } from '@/components/sky/SkyArc';
import { skyArc, skyPeriod } from '@/components/sky/sky';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { reverseGeocode } from '@/services/location';
import {
  CALCULATION_METHODS,
  MAX_ADJUSTMENT,
  PRAYER_ARABIC_NAMES,
  type PrayerName,
  formatPrayerClock,
  formatRemaining,
  getDayTimes,
  getNextAndCurrent,
} from '@/services/prayerTimes';
import { requestExactAlarms, requestNotificationPermission } from '@/services/notifications';

// Local Adhan audio files (offline)
const ADHAN_RECITERS = {
  mishary: { name: 'Mishary Rashid', url: '/audio/adhan-mishary.mp3' },
  makkah: { name: 'Makkah', url: '/audio/adhan-makkah.mp3' },
  madinah: { name: 'Madinah', url: '/audio/adhan-madinah.mp3' },
};

const PRAYER_ICONS: Record<PrayerName, React.ElementType> = {
  Fajr: CrescentIcon,
  Sunrise: SunriseIcon,
  Dhuhr: SunIcon,
  Asr: CloudSun,
  Maghrib: SunsetIcon,
  Isha: CrescentIcon,
};

type SettingsUpdate = UserSettings | ((prev: UserSettings) => UserSettings);

interface PrayerTimesPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: SettingsUpdate) => void;
}

interface PrayerTime {
  name: PrayerName;
  arabicName: string;
  /** Clock time for display, in the phone's time zone. */
  time: string;
  at: Date;
  icon: React.ElementType;
}


type LocationStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable';

export function PrayerTimesPage({ settings, onUpdateSettings }: PrayerTimesPageProps) {
  const navigate = useNavigate();
  const now = useNow();
  const hasSavedLocation = !!settings.cachedLocation;
  const [locationName, setLocationName] = useState(settings.cachedLocation?.name || '');
  const [locationStatus, setLocationStatus] = useState<LocationStatus>(hasSavedLocation ? 'granted' : 'idle');
  const [playingAdhan, setPlayingAdhan] = useState<string | null>(null);
  const adhanAudioRef = useRef<HTMLAudioElement | null>(null);

  const adhanReciter = settings.adhanReciter || 'mishary';
  const disabledAdhanPrayers = settings.disabledAdhanPrayers || [];
  const calculationMethod = settings.calculationMethod || 'MuslimWorldLeague';
  const asrMadhab = settings.asrMadhab ?? 'standard';
  const adjustments = settings.prayerAdjustments ?? {};
  const notificationsEnabled = settings.adhanNotificationsEnabled;
  const adjustmentsKey = JSON.stringify(adjustments);

  // Every time comes from the shared engine, so this page, Home, the widget and the adhan always agree.
  const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const prayerTimes: PrayerTime[] = useMemo(
    () =>
      getDayTimes(settings, now).map((p) => ({
        name: p.name,
        arabicName: PRAYER_ARABIC_NAMES[p.name],
        time: formatPrayerClock(p.time),
        at: p.time,
        icon: PRAYER_ICONS[p.name],
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      dayKey,
      settings.cachedLocation?.lat,
      settings.cachedLocation?.lng,
      calculationMethod,
      asrMadhab,
      settings.highLatitudeRule,
      adjustmentsKey,
    ]
  );

  const { next } = getNextAndCurrent(settings, now);
  const nextPrayer = next
    ? {
        prayer: {
          name: next.name,
          arabicName: PRAYER_ARABIC_NAMES[next.name],
          time: formatPrayerClock(next.time),
          at: next.time,
          icon: PRAYER_ICONS[next.name],
        } as PrayerTime,
        remaining: formatRemaining(next.time, now),
        tomorrow: next.time.getDate() !== now.getDate(),
      }
    : null;

  const update = useCallback(
    (patch: Partial<UserSettings>) => onUpdateSettings((prev) => ({ ...prev, ...patch })),
    [onUpdateSettings]
  );

  const playAdhan = (prayerName: string) => {
    if (playingAdhan === prayerName) {
      adhanAudioRef.current?.pause();
      if (adhanAudioRef.current) adhanAudioRef.current.currentTime = 0;
      setPlayingAdhan(null);
      return;
    }
    adhanAudioRef.current?.pause();
    const reciterData = ADHAN_RECITERS[adhanReciter];
    const audio = new Audio(reciterData.url);
    adhanAudioRef.current = audio;
    setPlayingAdhan(prayerName);
    audio.play().catch((err) => {
      console.error('Audio playback error:', err);
      setPlayingAdhan(null);
      toast({ title: "Couldn't play the adhan", description: 'Check that your phone is not on silent and try again.', variant: 'destructive' });
    });
    audio.onended = () => setPlayingAdhan(null);
  };

  const toggleAdhanForPrayer = (prayerName: string) => {
    const enabling = disabledAdhanPrayers.includes(prayerName);
    update({
      disabledAdhanPrayers: enabling
        ? disabledAdhanPrayers.filter((p) => p !== prayerName)
        : [...disabledAdhanPrayers, prayerName],
    });
    toast({ title: enabling ? `${prayerName} adhan on` : `${prayerName} adhan off` });
  };

  const changeReciter = (reciter: 'mishary' | 'makkah' | 'madinah') => {
    update({ adhanReciter: reciter });
    toast({ title: 'Adhan voice changed', description: ADHAN_RECITERS[reciter].name });
  };

  const changeCalculationMethod = (method: string) => {
    update({ calculationMethod: method });
    toast({ title: 'Calculation method changed', description: CALCULATION_METHODS[method]?.name || method });
  };

  const changeAdjustment = (name: PrayerName, delta: number) => {
    const current = adjustments[name] ?? 0;
    const value = Math.max(-MAX_ADJUSTMENT, Math.min(MAX_ADJUSTMENT, current + delta));
    update({ prayerAdjustments: { ...adjustments, [name]: value } });
  };

  useEffect(() => () => adhanAudioRef.current?.pause(), []);

  /**
   * Gets a fresh location. With `quiet`, failures keep the saved location without showing an error
   * (used on open, so the page never greets the user with a red toast).
   */
  const requestLocation = useCallback(async (quiet = false) => {
    // A quiet refresh keeps showing the saved times instead of a loading screen.
    if (!(quiet && settings.cachedLocation)) setLocationStatus('requesting');

    const keepSaved = (message: string) => {
      if (settings.cachedLocation) {
        setLocationStatus('granted');
        setLocationName(settings.cachedLocation.name || '');
        if (!quiet) toast({ title: "Couldn't refresh your location", description: `${message} Using your saved location.` });
      } else {
        setLocationStatus('denied');
        setLocationName('');
        if (!quiet) toast({ title: "Couldn't get your location", description: message, variant: 'destructive' });
      }
    };

    const applyLocation = async (latitude: number, longitude: number) => {
      setLocationStatus('granted');
      const coordinateName = `${latitude.toFixed(4)}°, ${longitude.toFixed(4)}°`;
      onUpdateSettings((prev) => ({
        ...prev,
        cachedLocation: { lat: latitude, lng: longitude, name: prev.cachedLocation?.name || coordinateName },
      }));
      setLocationName((n) => n || coordinateName);
      const place = await reverseGeocode(latitude, longitude);
      if (place) {
        setLocationName(place.name);
        onUpdateSettings((prev) => ({
          ...prev,
          cachedLocation: { lat: latitude, lng: longitude, name: place.name, city: place.city, state: place.state, country: place.country },
        }));
      }
    };

    if (Capacitor.isNativePlatform()) {
      try {
        // Some platforms report 'limited' (approximate location), which the plugin's types do not list
        const allowed = (status: string) => status === 'granted' || status === 'limited';
        let permission = await Geolocation.checkPermissions();
        if (!allowed(permission.location)) permission = await Geolocation.requestPermissions();
        if (!allowed(permission.location)) throw new Error('PERMISSION_DENIED');
        const position = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
        await applyLocation(position.coords.latitude, position.coords.longitude);
      } catch (error) {
        console.error('Native location error:', error);
        keepSaved(
          error instanceof Error && error.message === 'PERMISSION_DENIED'
            ? 'Location permission is off. Turn it on in the app settings.'
            : 'Check that location (GPS) is on and try again.'
        );
      }
      return;
    }

    if (!navigator.geolocation) {
      setLocationStatus(settings.cachedLocation ? 'granted' : 'unavailable');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => applyLocation(position.coords.latitude, position.coords.longitude),
      (error) => {
        keepSaved(
          error.code === error.PERMISSION_DENIED
            ? 'Location permission is off. Allow it for this site.'
            : error.code === error.TIMEOUT
              ? 'The location request took too long.'
              : 'Location is unavailable right now.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onUpdateSettings, hasSavedLocation]);

  // On open: refresh the location quietly in the background.
  useEffect(() => {
    requestLocation(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleNotifications = async () => {
    if (!notificationsEnabled) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        toast({
          title: 'Notifications are blocked',
          description: Capacitor.isNativePlatform()
            ? 'Allow notifications for My Deen Companion in your phone settings.'
            : 'Allow notifications for this site in your browser settings.',
          variant: 'destructive',
        });
        return;
      }
      update({ adhanNotificationsEnabled: true });
      // Android needs "Alarms & reminders" for the adhan to sound at the exact minute.
      const exact = await requestExactAlarms();
      toast(
        exact
          ? { title: 'Adhan notifications on', description: 'You will hear the adhan at each prayer time.' }
          : {
              title: 'Adhan on, but may be late',
              description: 'Allow "Alarms & reminders" for My Deen Companion in your phone settings so the adhan sounds on time.',
            }
      );
    } else {
      update({ adhanNotificationsEnabled: false });
      toast({ title: 'Adhan notifications off' });
    }
  };

  const prayersWithAdhan = prayerTimes.filter(p => p.name !== 'Sunrise');

  const hijri = toHijri(now, settings.hijriAdjustment ?? 0);
  const gregorian = now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
  const period = skyPeriod(settings, now);
  const arc = skyArc(settings, now);
  const nextKey = nextPrayer && !nextPrayer.tomorrow ? nextPrayer.prayer.name : null;

  return (
    <div className="min-h-screen bg-background pb-28">
      <header className={cn('sky px-4 pb-6 pt-[max(0.5rem,env(safe-area-inset-top))]', `sky-${period}`, (period === 'isha' || arc?.night) && 'sky-stars')}>
        <div className="flex items-center gap-2 py-1">
          <button type="button" className="sky-btn" onClick={() => navigate(-1)} aria-label="Back">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <h1 className="flex-1 text-[1.2rem] font-semibold tracking-[-0.01em]">Prayer times</h1>
          <button
            type="button"
            className="sky-btn"
            onClick={() => requestLocation(false)}
            disabled={locationStatus === 'requesting'}
            aria-label="Update my location"
          >
            <RefreshCw className={cn('h-5 w-5', locationStatus === 'requesting' && 'animate-spin')} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-1 flex items-center gap-1.5 px-1 text-sm text-white/90">
          {locationStatus === 'requesting' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : locationStatus === 'granted' ? (
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <MapPinOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span className="truncate">{locationName || 'No location yet'}</span>
        </p>
        <div className="mt-1 flex items-center justify-between px-1 text-sm text-white/90">
          <span>{gregorian}</span>
          <span>{formatHijri(hijri)}</span>
        </div>
        {locationStatus === 'granted' && nextPrayer && (
          <p className="mt-4 px-1 text-[1.05rem]">
            <b className="font-semibold">{nextPrayer.prayer.name}</b>
            {nextPrayer.tomorrow ? ' tomorrow' : ''} in{' '}
            <b className="font-semibold tabular-nums">{nextPrayer.remaining}</b>
          </p>
        )}
        {arc && locationStatus === 'granted' && <SkyArc model={arc} className="mt-3 block h-auto w-full" />}
      </header>

      <div className="space-y-4 p-4">
        {(locationStatus === 'denied' || locationStatus === 'unavailable') && (
          <section className="lift-card p-6 text-center">
            <span className="tile tile-lapis mx-auto"><MapPinOff className="h-7 w-7" aria-hidden="true" /></span>
            <h2 className="mt-4 text-lg font-semibold">Prayer times need your location</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Times are worked out on your phone from where you are. Your location is not sent anywhere.
            </p>
            <Button onClick={() => requestLocation(false)} className="mt-4 h-11 gap-2 rounded-full px-5">
              <MapPin className="h-4 w-4" aria-hidden="true" /> Use my location
            </Button>
          </section>
        )}

        {locationStatus === 'requesting' && (
          <section className="lift-card flex items-center gap-4 p-5" aria-busy="true">
            <Loader2 className="h-6 w-6 animate-spin text-lapis" aria-hidden="true" />
            <div>
              <h2 className="font-semibold">Finding your location</h2>
              <p className="text-sm text-muted-foreground">Allow location access if your phone asks.</p>
            </div>
          </section>
        )}

        {/* Today's six times */}
        {locationStatus === 'granted' && prayerTimes.length > 0 && (
          <section className="lift-card p-2" aria-label="Today's prayer times">
            <ul>
              {prayerTimes.map((prayer) => {
                const isNext = prayer.name === nextKey;
                const past = !isNext && prayer.at.getTime() <= now.getTime();
                const silent = disabledAdhanPrayers.includes(prayer.name);
                return (
                  <li
                    key={prayer.name}
                    aria-current={isNext ? 'time' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-[1.25rem] px-3 py-2.5',
                      isNext && 'bg-lapis-soft',
                      past && 'opacity-50'
                    )}
                  >
                    <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-2xl', isNext ? 'bg-primary text-primary-foreground' : 'bg-muted text-lapis')}>
                      <prayer.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={cn('text-[1rem]', isNext ? 'font-semibold' : 'font-medium')}>{prayer.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {isNext && nextPrayer ? `in ${nextPrayer.remaining}` : <span lang="ar" className="font-amiri text-sm">{prayer.arabicName}</span>}
                      </p>
                    </div>
                    <p className={cn('tabular-nums', isNext ? 'text-xl font-semibold text-lapis' : 'text-lg font-medium')}>{prayer.time}</p>
                    {prayer.name !== 'Sunrise' ? (
                      <button
                        type="button"
                        onClick={() => toggleAdhanForPrayer(prayer.name)}
                        aria-pressed={!silent}
                        aria-label={silent ? `Turn on the adhan for ${prayer.name}` : `Turn off the adhan for ${prayer.name}`}
                        className={cn('grid h-11 w-11 place-items-center rounded-full', silent ? 'text-muted-foreground' : 'text-lapis')}
                      >
                        {silent ? <BellOff className="h-5 w-5" aria-hidden="true" /> : <Bell className="h-5 w-5" aria-hidden="true" />}
                      </button>
                    ) : (
                      <span className="w-11" aria-hidden="true" />
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {locationStatus === 'granted' && (
          <section className="lift-card flex items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3">
              <span className="tile tile-saff h-11 w-11 rounded-2xl">
                {notificationsEnabled ? <Bell className="h-5 w-5" aria-hidden="true" /> : <BellOff className="h-5 w-5" aria-hidden="true" />}
              </span>
              <div>
                <p className="font-medium">Adhan notifications</p>
                <p className="text-sm text-muted-foreground">Plays the adhan at each prayer with a bell on</p>
              </div>
            </div>
            <Switch checked={!!notificationsEnabled} onCheckedChange={toggleNotifications} aria-label="Adhan notifications" />
          </section>
        )}

        {locationStatus === 'granted' && (
          <section className="lift-card space-y-4 p-4" aria-labelledby="calc-title">
            <h2 id="calc-title" className="text-base font-semibold tracking-normal">How times are worked out</h2>
            {/* Calculation Method */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Calculation Method</Label>
              <Select value={calculationMethod} onValueChange={changeCalculationMethod}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CALCULATION_METHODS).map(([key, { name }]) => (
                    <SelectItem key={key} value={key}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Asr time: standard or Hanafi */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Asr time</Label>
              <div role="radiogroup" aria-label="Asr time" className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                {([
                  ['standard', 'Standard', "Shafi'i, Maliki, Hanbali"],
                  ['hanafi', 'Hanafi', 'Later Asr'],
                ] as const).map(([value, label, hint]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={asrMadhab === value}
                    onClick={() => update({ asrMadhab: value })}
                    className={`rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      asrMadhab === value ? 'bg-card text-primary font-semibold shadow-sm' : 'text-muted-foreground'
                    }`}
                  >
                    {label}
                    <span className="block text-[11px] font-normal opacity-80">{hint}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Far north / south: how Fajr and Isha are found when the night is short */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Fajr and Isha in high latitudes</Label>
              <Select
                value={settings.highLatitudeRule ?? 'auto'}
                onValueChange={(v) => update({ highLatitudeRule: v as UserSettings['highLatitudeRule'] })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Automatic (recommended)</SelectItem>
                  <SelectItem value="middleOfTheNight">Middle of the night</SelectItem>
                  <SelectItem value="seventhOfTheNight">One-seventh of the night</SelectItem>
                  <SelectItem value="twilightAngle">Twilight angle</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Per-prayer minute adjustments to match the local mosque */}
            <details className="group rounded-xl border border-border">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-3 text-sm font-medium">
                Adjust minutes to match your mosque
                <Plus className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-45" aria-hidden="true" />
              </summary>
              <div className="space-y-1 px-2 pb-2">
                {prayerTimes.map((prayer) => {
                  const value = adjustments[prayer.name] ?? 0;
                  return (
                    <div key={prayer.name} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-1.5">
                      <span className="text-sm text-foreground">{prayer.name}</span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9"
                          aria-label={`${prayer.name} one minute earlier`}
                          disabled={value <= -MAX_ADJUSTMENT}
                          onClick={() => changeAdjustment(prayer.name, -1)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-10 text-center text-sm font-semibold tabular-nums text-foreground" aria-live="polite">
                          {value > 0 ? `+${value}` : value}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9"
                          aria-label={`${prayer.name} one minute later`}
                          disabled={value >= MAX_ADJUSTMENT}
                          onClick={() => changeAdjustment(prayer.name, 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </details>

            {/* Reciter Selection */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Adhan voice</Label>
              <div className="flex gap-2">
              <Select value={adhanReciter} onValueChange={(v) => changeReciter(v as 'mishary' | 'makkah' | 'madinah')}>
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mishary">Mishary Rashid</SelectItem>
                  <SelectItem value="makkah">Makkah</SelectItem>
                  <SelectItem value="madinah">Madinah</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                className="h-10 gap-2 rounded-full"
                onClick={() => playAdhan('preview')}
                aria-label={playingAdhan ? 'Stop the adhan' : 'Listen to this adhan'}
              >
                {playingAdhan ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
                {playingAdhan ? 'Stop' : 'Listen'}
              </Button>
              </div>
            </div>
            
          </section>
        )}
      </div>
    </div>
  );
}
