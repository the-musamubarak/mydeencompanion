import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Bell, BellOff, Sunrise, CloudSun, Clock, RefreshCw, MapPinOff, Loader2, Volume2, VolumeX } from 'lucide-react';
import { CrescentIcon, SunriseIcon, SunIcon, SunsetIcon } from '@/components/icons/IslamicIcons';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { UserSettings } from '@/hooks/useLocalStorage';
import { Coordinates, PrayerTimes as AdhanPrayerTimes, CalculationMethod, SunnahTimes } from 'adhan';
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

// Local Adhan audio files (offline)
const ADHAN_RECITERS = {
  mishary: { name: 'Mishary Rashid', url: '/audio/adhan-mishary.mp3' },
  makkah: { name: 'Makkah', url: '/audio/adhan-makkah.mp3' },
  madinah: { name: 'Madinah', url: '/audio/adhan-madinah.mp3' },
};

// Calculation methods
const CALCULATION_METHODS = {
  MuslimWorldLeague: { name: 'Muslim World League', method: CalculationMethod.MuslimWorldLeague },
  Egyptian: { name: 'Egyptian General Authority', method: CalculationMethod.Egyptian },
  Karachi: { name: 'University of Islamic Sciences, Karachi', method: CalculationMethod.Karachi },
  UmmAlQura: { name: 'Umm Al-Qura University, Makkah', method: CalculationMethod.UmmAlQura },
  Dubai: { name: 'Dubai', method: CalculationMethod.Dubai },
  MoonsightingCommittee: { name: 'Moonsighting Committee', method: CalculationMethod.MoonsightingCommittee },
  NorthAmerica: { name: 'Islamic Society of North America', method: CalculationMethod.NorthAmerica },
  Kuwait: { name: 'Kuwait', method: CalculationMethod.Kuwait },
  Qatar: { name: 'Qatar', method: CalculationMethod.Qatar },
  Singapore: { name: 'Singapore', method: CalculationMethod.Singapore },
  Tehran: { name: 'Institute of Geophysics, Tehran', method: CalculationMethod.Tehran },
  Turkey: { name: 'Diyanet İşleri Başkanlığı, Turkey', method: CalculationMethod.Turkey },
};

interface PrayerTimesPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

interface PrayerTime {
  name: string;
  arabicName: string;
  time: string;
  icon: React.ElementType;
}

interface CachedPrayerTimes {
  date: string;
  lat: number;
  lng: number;
  method: string;
  times: {
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
  };
}

interface ReverseLocation {
  city?: string;
  state?: string;
  country?: string;
  name: string;
}

async function reverseGeocode(latitude: number, longitude: number): Promise<ReverseLocation | null> {
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
      { signal: controller.signal }
    );
    window.clearTimeout(timeoutId);
    if (!response.ok) return null;
    const data = await response.json();
    const city = data.city || data.locality || data.principalSubdivision || '';
    const state = data.principalSubdivision || data.adminName1 || '';
    const country = data.countryName || data.countryCode || '';
    const parts = [city, state, country].filter((part, index, all) => part && all.indexOf(part) === index);
    return {
      city: city || undefined,
      state: state || undefined,
      country: country || undefined,
      name: parts.join(', ') || `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`,
    };
  } catch (error) {
    console.warn('Reverse geocoding failed:', error);
    return null;
  }
}

// Fetch prayer times from AlAdhan API with offline fallback
async function fetchPrayerTimes(
  latitude: number, 
  longitude: number, 
  method: string = 'MuslimWorldLeague'
): Promise<PrayerTime[]> {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const cacheKey = 'cached_prayer_times';
  
  // Check cache first
  const cachedData = localStorage.getItem(cacheKey);
  if (cachedData) {
    try {
      const cached: CachedPrayerTimes = JSON.parse(cachedData);
      // Use cache if same day, same location (within 0.01 degrees), and same method
      if (
        cached.date === today &&
        Math.abs(cached.lat - latitude) < 0.01 &&
        Math.abs(cached.lng - longitude) < 0.01 &&
        cached.method === method
      ) {
        return formatPrayerTimes(cached.times);
      }
    } catch (e) {
      console.error('Cache parse error:', e);
    }
  }
  
  // Method mapping for API
  const methodMap: Record<string, number> = {
    MuslimWorldLeague: 3,
    Egyptian: 5,
    Karachi: 1,
    UmmAlQura: 4,
    Dubai: 8,
    MoonsightingCommittee: 15,
    NorthAmerica: 2,
    Kuwait: 9,
    Qatar: 10,
    Singapore: 11,
    Tehran: 7,
    Turkey: 13,
  };
  
  try {
    const apiMethod = methodMap[method] || 3;
    const response = await fetch(
      `https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=${apiMethod}`
    );
    
    if (!response.ok) throw new Error('API request failed');
    
    const data = await response.json();
    const timings = data.data.timings;
    
    const times = {
      Fajr: timings.Fajr,
      Sunrise: timings.Sunrise,
      Dhuhr: timings.Dhuhr,
      Asr: timings.Asr,
      Maghrib: timings.Maghrib,
      Isha: timings.Isha,
    };
    
    // Cache the result
    const cacheData: CachedPrayerTimes = {
      date: today,
      lat: latitude,
      lng: longitude,
      method,
      times,
    };
    localStorage.setItem(cacheKey, JSON.stringify(cacheData));
    
    return formatPrayerTimes(times);
  } catch (error) {
    console.error('API fetch failed, using offline calculation:', error);
    // Fallback to offline calculation
    return calculatePrayerTimesOffline(latitude, longitude, method);
  }
}

// Offline calculation using adhan library
function calculatePrayerTimesOffline(
  latitude: number, 
  longitude: number,
  method: string = 'MuslimWorldLeague'
): PrayerTime[] {
  const coordinates = new Coordinates(latitude, longitude);
  const methodConfig = CALCULATION_METHODS[method as keyof typeof CALCULATION_METHODS];
  const params = methodConfig ? methodConfig.method() : CalculationMethod.MuslimWorldLeague();
  
  const prayerTimes = new AdhanPrayerTimes(coordinates, new Date(), params);
  
  const formatTime = (time: Date) => {
    return time.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).replace(/^24:/, '00:');
  };

  const times = {
    Fajr: formatTime(prayerTimes.fajr),
    Sunrise: formatTime(prayerTimes.sunrise),
    Dhuhr: formatTime(prayerTimes.dhuhr),
    Asr: formatTime(prayerTimes.asr),
    Maghrib: formatTime(prayerTimes.maghrib),
    Isha: formatTime(prayerTimes.isha),
  };
  
  return formatPrayerTimes(times);
}

function formatPrayerTimes(times: { Fajr: string; Sunrise: string; Dhuhr: string; Asr: string; Maghrib: string; Isha: string }): PrayerTime[] {
  const formatTo12Hour = (time24: string) => {
    const [hours, minutes] = time24.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12;
    return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
  };
  
  return [
    { name: 'Fajr', arabicName: 'الفجر', time: formatTo12Hour(times.Fajr), icon: CrescentIcon },
    { name: 'Sunrise', arabicName: 'الشروق', time: formatTo12Hour(times.Sunrise), icon: SunriseIcon },
    { name: 'Dhuhr', arabicName: 'الظهر', time: formatTo12Hour(times.Dhuhr), icon: SunIcon },
    { name: 'Asr', arabicName: 'العصر', time: formatTo12Hour(times.Asr), icon: CloudSun },
    { name: 'Maghrib', arabicName: 'المغرب', time: formatTo12Hour(times.Maghrib), icon: SunsetIcon },
    { name: 'Isha', arabicName: 'العشاء', time: formatTo12Hour(times.Isha), icon: CrescentIcon },
  ];
}

function getNextPrayer(prayerTimes: PrayerTime[]): { prayer: PrayerTime; remaining: string } | null {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  for (const prayer of prayerTimes) {
    const [time, period] = prayer.time.split(' ');
    const [hours, mins] = time.split(':').map(Number);
    let prayerHours = hours;
    if (period === 'PM' && hours !== 12) prayerHours += 12;
    if (period === 'AM' && hours === 12) prayerHours = 0;
    
    const prayerMinutes = prayerHours * 60 + mins;
    
    if (prayerMinutes > currentMinutes) {
      const diff = prayerMinutes - currentMinutes;
      const h = Math.floor(diff / 60);
      const m = diff % 60;
      return { 
        prayer, 
        remaining: h > 0 ? `${h}h ${m}m` : `${m}m` 
      };
    }
  }
  
  // Next prayer is Fajr tomorrow
  return { prayer: prayerTimes[0], remaining: 'Tomorrow' };
}

type LocationStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable';

export function PrayerTimesPage({ settings, onUpdateSettings }: PrayerTimesPageProps) {
  const navigate = useNavigate();
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    settings.cachedLocation ? { lat: settings.cachedLocation.lat, lng: settings.cachedLocation.lng } : null
  );
  const [locationName, setLocationName] = useState(settings.cachedLocation?.name || '');
  const [locationStatus, setLocationStatus] = useState<LocationStatus>(
    settings.cachedLocation ? 'granted' : 'idle'
  );
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([]);
  const [nextPrayer, setNextPrayer] = useState<{ prayer: PrayerTime; remaining: string } | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(settings.prayerNotifications || false);
  const [playingAdhan, setPlayingAdhan] = useState<string | null>(null);
  const adhanAudioRef = useRef<HTMLAudioElement | null>(null);
  
  const adhanReciter = settings.adhanReciter || 'mishary';
  const disabledAdhanPrayers = settings.disabledAdhanPrayers || [];
  const calculationMethod = settings.calculationMethod || 'MuslimWorldLeague';
  
  const playAdhan = (prayerName: string) => {
    // Check if Adhan is disabled for this prayer
    if (disabledAdhanPrayers.includes(prayerName)) {
      toast({ title: 'Adhan Disabled', description: `Adhan is turned off for ${prayerName}` });
      return;
    }
    
    // If same prayer is playing, stop it
    if (playingAdhan === prayerName) {
      if (adhanAudioRef.current) {
        adhanAudioRef.current.pause();
        adhanAudioRef.current.currentTime = 0;
      }
      setPlayingAdhan(null);
      return;
    }
    
    // Stop any currently playing adhan
    if (adhanAudioRef.current) {
      adhanAudioRef.current.pause();
      adhanAudioRef.current.currentTime = 0;
    }
    
    // Create and play local audio
    const reciterData = ADHAN_RECITERS[adhanReciter];
    const audio = new Audio(reciterData.url);
    adhanAudioRef.current = audio;
    
    setPlayingAdhan(prayerName);
    
    audio.play().then(() => {
      toast({ title: 'Playing Adhan', description: `${prayerName} - ${reciterData.name}` });
    }).catch((err) => {
      console.error('Audio playback error:', err);
      setPlayingAdhan(null);
      toast({ title: 'Audio Error', description: 'Unable to play Adhan.', variant: 'destructive' });
    });
    
    audio.onended = () => {
      setPlayingAdhan(null);
    };
  };
  
  const toggleAdhanForPrayer = (prayerName: string) => {
    const newDisabled = disabledAdhanPrayers.includes(prayerName)
      ? disabledAdhanPrayers.filter(p => p !== prayerName)
      : [...disabledAdhanPrayers, prayerName];
    
    onUpdateSettings({ ...settings, disabledAdhanPrayers: newDisabled });
    toast({ 
      title: disabledAdhanPrayers.includes(prayerName) ? 'Adhan Enabled' : 'Adhan Disabled',
      description: `${prayerName} Adhan ${disabledAdhanPrayers.includes(prayerName) ? 'enabled' : 'disabled'}`
    });
  };
  
  const changeReciter = (reciter: 'mishary' | 'makkah' | 'madinah') => {
    onUpdateSettings({ ...settings, adhanReciter: reciter });
    toast({ title: 'Reciter Changed', description: ADHAN_RECITERS[reciter].name });
  };
  
  const changeCalculationMethod = (method: string) => {
    onUpdateSettings({ ...settings, calculationMethod: method });
    // Refetch prayer times with new method
    if (location) {
      fetchPrayerTimes(location.lat, location.lng, method).then(times => {
        setPrayerTimes(times);
        setNextPrayer(getNextPrayer(times));
      });
    }
    toast({ title: 'Calculation Method Changed', description: CALCULATION_METHODS[method as keyof typeof CALCULATION_METHODS]?.name || method });
  };
  
  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (adhanAudioRef.current) {
        adhanAudioRef.current.pause();
      }
    };
  }, []);
  
  const requestLocation = useCallback(async () => {
    setLocationStatus('requesting');
    setLocationName('Getting your location...');

    const applyLocation = async (latitude: number, longitude: number) => {
      setLocation({ lat: latitude, lng: longitude });
      setLocationStatus('granted');
      const coordinateName = `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`;
      const name = settings.cachedLocation?.name || coordinateName;
      setLocationName(name);
      onUpdateSettings({
        ...settings,
        cachedLocation: { lat: latitude, lng: longitude, name },
      });

      const reverseLocation = await reverseGeocode(latitude, longitude);
      if (reverseLocation) {
        setLocationName(reverseLocation.name);
        onUpdateSettings({
          ...settings,
          cachedLocation: {
            lat: latitude,
            lng: longitude,
            name: reverseLocation.name,
            city: reverseLocation.city,
            state: reverseLocation.state,
            country: reverseLocation.country,
          },
        });
      }

      try {
        const times = await fetchPrayerTimes(latitude, longitude, calculationMethod);
        setPrayerTimes(times);
        setNextPrayer(getNextPrayer(times));
        toast({
          title: 'Location Updated',
          description: 'Prayer times calculated for your location.',
        });
      } catch (error) {
        console.error('Failed to calculate prayer times:', error);
        setLocationStatus('denied');
        setLocationName('Prayer times unavailable');
        toast({
          title: 'Prayer Times Error',
          description: 'The location was found, but prayer times could not be calculated.',
          variant: 'destructive',
        });
      }
    };

    if (Capacitor.isNativePlatform()) {
      try {
        let permission = await Geolocation.checkPermissions();
        if (permission.location !== 'granted' && permission.location !== 'limited') {
          permission = await Geolocation.requestPermissions();
        }
        if (permission.location !== 'granted' && permission.location !== 'limited') {
          throw new Error('PERMISSION_DENIED');
        }
        const position = await Geolocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        });
        await applyLocation(position.coords.latitude, position.coords.longitude);
      } catch (error) {
        console.error('Native location error:', error);
        if (settings.cachedLocation) {
          setLocationStatus('granted');
          setLocationName(settings.cachedLocation.name);
        } else {
          setLocationStatus('denied');
          setLocationName('Location not available');
        }
        toast({
          title: 'Location Error',
          description: settings.cachedLocation
            ? 'Could not refresh location. Using your saved location.'
            : error instanceof Error && error.message === 'PERMISSION_DENIED'
              ? 'Location permission was denied. Enable it in app settings.'
              : 'Could not get your location. Check GPS and try again.',
          variant: 'destructive',
        });
      }
      return;
    }

    if (!navigator.geolocation) {
      setLocationStatus('unavailable');
      setLocationName('Geolocation not supported');
      toast({ 
        title: 'Location Unavailable', 
        description: 'Your browser does not support geolocation.',
        variant: 'destructive'
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await applyLocation(latitude, longitude);
      },
      (error) => {
        let errorMessage = 'Unable to get your location.';
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage = 'Location permission was denied. Please allow location access.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage = 'Location information is unavailable.';
        } else if (error.code === error.TIMEOUT) {
          errorMessage = 'Location request timed out.';
        }
        
        if (settings.cachedLocation) {
          setLocationStatus('granted');
          setLocationName(settings.cachedLocation.name);
        } else {
          setLocationStatus('denied');
          setLocation(null);
          setLocationName('Location not available');
        }
        toast({ 
          title: 'Location Error', 
          description: settings.cachedLocation
            ? `${errorMessage} Using your saved location.`
            : errorMessage,
          variant: 'destructive'
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0 // Always get fresh location
      }
    );
  }, [calculationMethod]);
  
  // Request location on mount
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  // Calculate immediately from the saved location while a fresh fix is requested.
  useEffect(() => {
    if (!settings.cachedLocation) return;
    fetchPrayerTimes(
      settings.cachedLocation.lat,
      settings.cachedLocation.lng,
      calculationMethod
    ).then((times) => {
      setPrayerTimes(times);
      setNextPrayer(getNextPrayer(times));
    }).catch((error) => {
      console.error('Saved-location calculation failed:', error);
    });
  }, [settings.cachedLocation?.lat, settings.cachedLocation?.lng, calculationMethod]);
  
  // Update remaining time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      if (prayerTimes.length > 0) {
        setNextPrayer(getNextPrayer(prayerTimes));
      }
    }, 60000);
    
    return () => clearInterval(interval);
  }, [prayerTimes]);
  
  const toggleNotifications = async () => {
    if (!notificationsEnabled) {
      if ('Notification' in window) {
        // Check current permission status first
        if (Notification.permission === 'denied') {
          toast({ 
            title: 'Notifications Blocked', 
            description: 'Please enable notifications in your browser settings (click the lock icon in the address bar).',
            variant: 'destructive'
          });
          return;
        }
        
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          setNotificationsEnabled(true);
          onUpdateSettings({ ...settings, prayerNotifications: true });
          toast({ title: 'Notifications Enabled', description: 'You will be notified before each prayer time.' });
          // Show a test notification
          new Notification('Prayer Notifications Active', {
            body: 'You will receive prayer time reminders.',
            icon: '/app-icon.png'
          });
        } else if (permission === 'denied') {
          toast({ 
            title: 'Permission Denied', 
            description: 'Notifications are blocked. Please enable them in browser settings.',
            variant: 'destructive'
          });
        } else {
          toast({ 
            title: 'Permission Required', 
            description: 'Please allow notifications when prompted.',
            variant: 'destructive'
          });
        }
      } else {
        toast({ 
          title: 'Not Supported', 
          description: 'Your browser does not support notifications.',
          variant: 'destructive'
        });
      }
    } else {
      setNotificationsEnabled(false);
      onUpdateSettings({ ...settings, prayerNotifications: false });
      toast({ title: 'Notifications Disabled', description: 'Prayer reminders turned off.' });
    }
  };

  const prayersWithAdhan = prayerTimes.filter(p => p.name !== 'Sunrise');

  return (
    <div className="min-h-screen page-backdrop pb-28">
      {/* Header */}
      <div className="sticky top-0 z-40 glass-nav border-b border-border/60">
        <div className="flex items-center gap-4 p-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-foreground">Prayer Times</h1>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              {locationStatus === 'requesting' ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : locationStatus === 'granted' ? (
                <MapPin className="w-3 h-3 text-primary" />
              ) : (
                <MapPinOff className="w-3 h-3 text-destructive" />
              )}
              <span>{locationName}</span>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={requestLocation}
            disabled={locationStatus === 'requesting'}
          >
            <RefreshCw className={`w-5 h-5 ${locationStatus === 'requesting' ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Location Permission Card - Show when denied or unavailable */}
        {(locationStatus === 'denied' || locationStatus === 'unavailable') && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-2xl bg-destructive/10 border border-destructive/20"
          >
            <div className="flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center">
                <MapPinOff className="w-8 h-8 text-destructive" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">Location Required</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  We need your location to calculate accurate prayer times for your area.
                </p>
              </div>
              <Button onClick={requestLocation} className="gap-2">
                <MapPin className="w-4 h-4" />
                Allow Location Access
              </Button>
            </div>
          </motion.div>
        )}

        {/* Loading State */}
        {locationStatus === 'requesting' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-2xl bg-card border border-border"
          >
            <div className="flex flex-col items-center text-center gap-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <div>
                <h2 className="text-lg font-bold text-foreground">Getting Your Location</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Please allow location access when prompted...
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Next Prayer Card - Only show when location is granted */}
        {locationStatus === 'granted' && nextPrayer && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-3xl bg-primary text-primary-foreground shadow-elevated`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-sm">Next Prayer</p>
                <h2 className="text-3xl font-bold">{nextPrayer.prayer.name}</h2>
                <p className="font-amiri text-xl">{nextPrayer.prayer.arabicName}</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold">{nextPrayer.prayer.time}</p>
                <div className="flex items-center gap-1 text-white/80">
                  <Clock className="w-4 h-4" />
                  <span>{nextPrayer.remaining} remaining</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Adhan Settings - Always visible */}
        {locationStatus === 'granted' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-4 rounded-xl bg-card border border-border space-y-4"
          >
            <h3 className="font-semibold text-foreground">Adhan & Prayer Settings</h3>
            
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
            
            {/* Reciter Selection */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Adhan Reciter</Label>
              <Select value={adhanReciter} onValueChange={(v) => changeReciter(v as 'mishary' | 'makkah' | 'madinah')}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mishary">Mishary Rashid</SelectItem>
                  <SelectItem value="makkah">Makkah</SelectItem>
                  <SelectItem value="madinah">Madinah</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Per-prayer Adhan toggle */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Enable Adhan for each prayer</Label>
              <div className="grid grid-cols-2 gap-2">
                {prayersWithAdhan.map((prayer) => (
                  <div key={prayer.name} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                        <prayer.icon className="w-4 h-4" />
                      </div>
                      <span className="text-sm text-foreground">{prayer.name}</span>
                    </div>
                    <Switch
                      checked={!disabledAdhanPrayers.includes(prayer.name)}
                      onCheckedChange={() => toggleAdhanForPrayer(prayer.name)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Notifications Toggle - Only show when location is granted */}
        {locationStatus === 'granted' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="p-4 rounded-xl bg-card border border-border"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {notificationsEnabled ? (
                  <Bell className="w-5 h-5 text-primary" />
                ) : (
                  <BellOff className="w-5 h-5 text-muted-foreground" />
                )}
                <div>
                  <p className="font-medium text-foreground">Prayer Notifications</p>
                  <p className="text-sm text-muted-foreground">Get reminded before each prayer</p>
                </div>
              </div>
              <Switch checked={notificationsEnabled} onCheckedChange={toggleNotifications} />
            </div>
          </motion.div>
        )}

        {/* All Prayer Times - Only show when location is granted */}
        {locationStatus === 'granted' && prayerTimes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-2"
          >
            <h3 className="font-semibold text-foreground mb-3">Today's Prayer Times</h3>
            {prayerTimes.map((prayer, index) => (
              <motion.div
                key={prayer.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className={`flex items-center justify-between p-4 rounded-xl bg-card border border-border ${
                  nextPrayer?.prayer.name === prayer.name ? 'ring-2 ring-primary' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <prayer.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{prayer.name}</p>
                    <p className="font-amiri text-muted-foreground">{prayer.arabicName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-lg font-semibold text-foreground">{prayer.time}</p>
                  {prayer.name !== 'Sunrise' && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-9 w-9 ${disabledAdhanPrayers.includes(prayer.name) ? 'opacity-50' : ''}`}
                      onClick={() => playAdhan(prayer.name)}
                    >
                      {playingAdhan === prayer.name ? (
                        <VolumeX className="w-5 h-5 text-primary" />
                      ) : (
                        <Volume2 className={`w-5 h-5 ${disabledAdhanPrayers.includes(prayer.name) ? 'text-muted-foreground/50' : 'text-muted-foreground'}`} />
                      )}
                    </Button>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
