import { useState, useEffect, useCallback } from 'react';
import { KaabaIcon } from '@/components/icons/IslamicIcons';
import { motion } from 'framer-motion';
import { MapPin, Compass, AlertCircle, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { UserSettings } from '@/hooks/useLocalStorage';
import { Coordinates, Qibla } from 'adhan';

interface QiblaPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

// iOS 13+ exposes a static permission request on DeviceOrientationEvent
interface IOSOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

// Kaaba coordinates (precise)
const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function QiblaPage({ settings }: QiblaPageProps) {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationName, setLocationName] = useState('Getting location...');
  const [qiblaDirection, setQiblaDirection] = useState<number | null>(null);
  const [compassHeading, setCompassHeading] = useState<number>(0);
  const [distance, setDistance] = useState<number | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [compassSupported, setCompassSupported] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  // Get user location and calculate Qibla using adhan library
  const getLocation = useCallback(() => {
    setIsLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, lng: longitude });
          setLocationName(`${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`);
          
          // Use adhan library's Qibla function for accurate calculation
          const coords = new Coordinates(latitude, longitude);
          const qibla = Qibla(coords);
          setQiblaDirection(qibla);
          
          const dist = calculateDistance(latitude, longitude, KAABA_LAT, KAABA_LNG);
          setDistance(dist);
          setIsLoading(false);
        },
        (error) => {
          console.error('Location error:', error);
          setPermissionDenied(true);
          setIsLoading(false);
          // Default to a sample location
          const defaultLat = 40.7128;
          const defaultLng = -74.006;
          setLocation({ lat: defaultLat, lng: defaultLng });
          
          const coords = new Coordinates(defaultLat, defaultLng);
          setQiblaDirection(Qibla(coords));
          setDistance(calculateDistance(defaultLat, defaultLng, KAABA_LAT, KAABA_LNG));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  }, []);

  useEffect(() => {
    getLocation();
  }, [getLocation]);

  useEffect(() => {
    let lastHeading = 0;
    let hasAbsoluteOrientation = false;
    
    // Compass heading calculation - proper handling for both iOS and Android
    const handleOrientation = (event: DeviceOrientationEvent) => {
      let heading: number | null = null;

      // iOS uses webkitCompassHeading - this is already the heading relative to true north
      const iosEvent = event as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (iosEvent.webkitCompassHeading !== undefined) {
        heading = iosEvent.webkitCompassHeading;
      }
      // Android with absolute orientation - alpha is the heading when absolute is true
      else if (event.absolute === true && event.alpha !== null) {
        // For Android absolute orientation, alpha = 0 means pointing north
        // We need to invert it: heading = 360 - alpha
        heading = (360 - event.alpha) % 360;
        hasAbsoluteOrientation = true;
      }
      // Fallback for Android without absolute (less accurate)
      else if (event.alpha !== null && !hasAbsoluteOrientation) {
        heading = (360 - event.alpha) % 360;
      }

      if (heading !== null && !isNaN(heading)) {
        // Low-pass filter to smooth the heading and reduce jitter
        let diff = heading - lastHeading;
        
        // Handle wrap-around at 0/360 degrees
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        
        // Smoothing factor (0.15 for smoother, 0.3 for more responsive)
        const smoothingFactor = 0.15;
        const smoothed = ((lastHeading + diff * smoothingFactor) + 360) % 360;
        lastHeading = smoothed;
        
        setCompassHeading(smoothed);
      }
    };

    // Setup compass with proper event listeners
    const setupCompass = async () => {
      if (!('DeviceOrientationEvent' in window)) {
        setCompassSupported(false);
        return;
      }

      // iOS 13+ requires permission request
      // Only iOS needs (and allows) this request without a tap. Recent Chrome, and so the Android WebView, also
      // exposes requestPermission, but calling it without a tap is refused there, which wrongly hid the compass.
      const requestPermission = (DeviceOrientationEvent as unknown as IOSOrientationEvent).requestPermission;
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (isIOS && typeof requestPermission === 'function') {
        try {
          const permissionState = await requestPermission();
          if (permissionState === 'granted') {
            window.addEventListener('deviceorientation', handleOrientation, true);
          } else {
            setCompassSupported(false);
          }
        } catch {
          setCompassSupported(false);
        }
      } else {
        // Android - prefer deviceorientationabsolute for true north heading
        // This event provides absolute orientation relative to Earth's coordinate frame
        if ('ondeviceorientationabsolute' in window) {
          window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
        }
        // Also listen to regular deviceorientation as fallback
        window.addEventListener('deviceorientation', handleOrientation, true);
      }
    };

    setupCompass();

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
      window.removeEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    };
  }, []);

  // Calculate the rotation needed to point the arrow to Qibla
  const arrowRotation = qiblaDirection !== null 
    ? qiblaDirection - compassHeading
    : 0;

  // Check if user is facing Qibla (within 10 degrees)
  const normalizedRotation = ((arrowRotation % 360) + 360) % 360;
  const isPointingToQibla = normalizedRotation < 10 || normalizedRotation > 350;

  return (
    <div className="min-h-screen bg-background pb-28">
      <PageHeader
        title="Qibla"
        back
        showSettings={false}
        actions={
          <button
            type="button"
            onClick={getLocation}
            disabled={isLoading}
            aria-label="Find my location again"
            className="grid h-11 w-11 place-items-center rounded-full text-primary hover:bg-muted disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        }
      />
      <p className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{locationName}</span>
      </p>

      <div className="p-4 flex flex-col items-center justify-center min-h-[70vh]">
        {permissionDenied && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/30 flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-destructive" />
            <p className="text-sm text-foreground">Location access denied. Showing default direction.</p>
          </motion.div>
        )}

        {!compassSupported && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl bg-muted border border-border"
          >
            <p className="text-sm text-muted-foreground text-center">
              Compass not available on this device. Qibla is {qiblaDirection?.toFixed(0)}° from North.
              <br />
              <span className="text-xs">On iOS, tap the button below to enable compass.</span>
            </p>
            <Button 
              variant="outline" 
              className="mt-3 w-full"
              onClick={async () => {
                const requestPermission = (DeviceOrientationEvent as unknown as IOSOrientationEvent).requestPermission;
                if (typeof requestPermission === 'function') {
                  try {
                    const permissionState = await requestPermission();
                    if (permissionState === 'granted') {
                      window.location.reload();
                    }
                  } catch (e) {
                    console.error('Permission request failed:', e);
                  }
                }
              }}
            >
              Enable Compass
            </Button>
          </motion.div>
        )}

        {/* Compass */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative w-72 h-72 mb-8"
        >
          {/* Outer ring - rotates with device heading */}
          <motion.div 
            className="absolute inset-0 rounded-full border-4 border-border bg-card shadow-xl overflow-hidden"
            style={{ transform: `rotate(${-compassHeading}deg)` }}
          >
            {/* Cardinal directions */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 text-base font-bold text-destructive">N</div>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-base font-semibold text-muted-foreground">S</div>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 text-base font-semibold text-muted-foreground">E</div>
            <div className="absolute left-2 top-1/2 -translate-y-1/2 text-base font-semibold text-muted-foreground">W</div>

            {/* Degree markers */}
            {Array.from({ length: 36 }, (_, i) => (
              <div
                key={i}
                className="absolute top-0 left-1/2 h-full w-0.5 origin-center -translate-x-1/2"
                style={{ transform: `translateX(-50%) rotate(${i * 10}deg)` }}
              >
                <div className={`w-0.5 ${i % 3 === 0 ? 'h-4 bg-foreground/40' : 'h-2 bg-border'}`} />
              </div>
            ))}
          </motion.div>

          {/* Qibla pointer - always points to Qibla */}
          <div
            className="absolute inset-6 flex items-center justify-center pointer-events-none"
            style={{ transform: `rotate(${arrowRotation}deg)` }}
          >
            <div className="relative h-full w-full flex items-center justify-center">
              {/* Arrow */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2">
                <svg 
                  className="w-10 h-20"
                  viewBox="0 0 40 80"
                >
                  <path 
                    d="M20 0 L35 30 L25 25 L25 80 L15 80 L15 25 L5 30 Z"
                    className={`transition-colors duration-300 ${
                      isPointingToQibla 
                        ? 'fill-primary' 
                        : 'fill-primary'
                    }`}
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Center Kaaba */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all duration-500 ${
              isPointingToQibla 
                ? 'bg-gradient-to-br from-primary to-primary/80 scale-110' 
                : 'bg-gradient-to-br from-primary to-primary/80'
            }`}>
              <KaabaIcon className="h-9 w-9 text-primary" />
            </div>
          </div>

          {/* Pointing indicator */}
          {isPointingToQibla && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-lg"
            >
              Facing Qibla
            </motion.div>
          )}
        </motion.div>

        {/* Info */}
        <div className="text-center space-y-2 mt-4">
          <h2 className="text-2xl font-bold text-foreground font-amiri">القبلة</h2>
          
          {qiblaDirection !== null && (
            <div className="space-y-1">
              <p className="text-xl font-bold text-primary">
                {Math.round(qiblaDirection)}°
              </p>
              <p className="text-sm text-muted-foreground">from North</p>
            </div>
          )}
          
          {distance !== null && (
            <p className="text-sm text-muted-foreground mt-2">
              {Math.round(distance).toLocaleString()} km to Makkah
            </p>
          )}

          {compassSupported && (
            <p className="text-xs text-muted-foreground mt-2">
              Your heading: {Math.round(compassHeading)}°
            </p>
          )}
        </div>

        {/* How to use */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 p-4 rounded-2xl bg-card border border-border/70 shadow-card w-full max-w-sm"
        >
          <div className="flex items-center gap-3 mb-3">
            <Compass className="w-5 h-5 text-primary" />
            <p className="font-medium text-foreground">How to use</p>
          </div>
          <ul className="text-sm text-muted-foreground space-y-2">
            <li>1. Hold your phone flat</li>
            <li>2. Rotate until the arrow points up</li>
            <li>3. Green = You're facing Qibla</li>
          </ul>
          <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border">
            Tip: Move away from metal objects for better accuracy
          </p>
        </motion.div>
      </div>
    </div>
  );
}
