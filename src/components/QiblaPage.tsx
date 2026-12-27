import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, LocateFixed } from 'lucide-react';
import { QiblaDial } from '@/components/qibla/QiblaDial';
import { buzz, turnBetween, useCompass } from '@/hooks/useCompass';
import type { UserSettings } from '@/hooks/useLocalStorage';
import { cn } from '@/lib/utils';
import { getDeviceCoords, reverseGeocode, type LocationError } from '@/services/location';
import { compassPoint, distanceToKaabaKm, isFacing, qiblaBearing } from '@/services/qibla';

interface QiblaPageProps {
  settings: UserSettings;
  onUpdateSettings: (update: (prev: UserSettings) => UserSettings) => void;
}

export function QiblaPage({ settings, onUpdateSettings }: QiblaPageProps) {
  const navigate = useNavigate();
  const place = settings.cachedLocation ?? null;
  const [locating, setLocating] = useState(false);
  const [problem, setProblem] = useState<LocationError | null>(null);

  const locate = useCallback(async () => {
    setLocating(true);
    try {
      const { lat, lng } = await getDeviceCoords();
      setProblem(null);
      const coordinates = `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`;
      onUpdateSettings((prev) => ({ ...prev, cachedLocation: { ...prev.cachedLocation, lat, lng, name: prev.cachedLocation?.name || coordinates } }));
      setLocating(false);
      const found = await reverseGeocode(lat, lng);
      if (found) onUpdateSettings((prev) => ({ ...prev, cachedLocation: { lat, lng, name: found.name, city: found.city, state: found.state, country: found.country } }));
    } catch (e) {
      setProblem(e === 'denied' ? 'denied' : 'unavailable');
      setLocating(false);
    }
  }, [onUpdateSettings]);

  // The saved place shows at once; a fresh position follows, in case the person has travelled
  const locateOnOpen = useRef(locate);
  useEffect(() => void locateOnOpen.current(), []);

  const { heading, status, needsCalibration, enable } = useCompass(place);
  const bearing = place ? qiblaBearing(place.lat, place.lng) : null;
  const turn = bearing !== null && heading !== null ? turnBetween(heading, bearing) : null;

  const [facing, setFacing] = useState(false);
  const facingNow = turn !== null && isFacing(turn, facing);
  useEffect(() => {
    if (facingNow === facing) return;
    setFacing(facingNow);
    if (facingNow) buzz();
  }, [facingNow, facing]);

  const hint = !place
    ? null
    : facingNow
    ? 'You are facing the Qibla'
    : turn !== null
    ? `Turn ${turn > 0 ? 'right' : 'left'}`
    : status === 'none'
    ? 'This phone has no compass'
    : status === 'ask'
    ? 'The compass is off'
    : 'Reading the compass';

  return (
    <div className={cn('qibla pb-[calc(4.25rem+max(1rem,env(safe-area-inset-bottom)))]', facingNow && 'qibla-facing')}>
      <header className="flex items-center justify-between px-4 pt-3">
        <button type="button" onClick={() => navigate(-1)} aria-label="Back" className="sky-btn">
          <ArrowLeft className="h-6 w-6" aria-hidden="true" />
        </button>
        <h1 className="flex items-baseline gap-2.5 text-[1.3rem] font-semibold">
          Qibla
          <span lang="ar" dir="rtl" className="font-quran text-[1.35rem] font-normal leading-none text-white/80">القِبْلَة</span>
        </h1>
        <button type="button" onClick={locate} disabled={locating} aria-label="Find my location again" className="sky-btn disabled:opacity-60">
          <LocateFixed className={cn('h-5 w-5', locating && 'animate-pulse')} aria-hidden="true" />
        </button>
      </header>

      {place ? (
        <main className="flex flex-1 flex-col items-center px-5">
          <QiblaDial heading={heading ?? 0} bearing={bearing!} turn={turn} facing={facingNow} />

          <div className="-mt-1 text-center">
            <p className="text-[1.45rem] font-semibold leading-tight" aria-live="polite">{hint}</p>
            <p className="mx-auto mt-1.5 min-h-[2.75rem] max-w-[19rem] text-[0.93rem] leading-snug text-white/75">
              {facingNow
                ? 'Keep the phone where it is and pray in this direction.'
                : status === 'none'
                ? `Face north, then turn to ${Math.round(bearing!)}° (${compassPoint(bearing!)}).`
                : status === 'ask'
                ? 'Allow it once and the dial will follow your phone.'
                : needsCalibration
                ? 'The compass is unsure. Move your phone in a figure of 8, away from metal.'
                : turn !== null
                ? 'Your phone will vibrate when you face the Qibla.'
                : 'Hold your phone flat in front of you.'}
            </p>
            {status === 'ask' && (
              <button type="button" onClick={enable} className="qibla-action mt-2">Turn on the compass</button>
            )}
          </div>

          <dl className="mt-auto grid w-full max-w-sm grid-cols-[1fr_auto] gap-x-4 border-t border-white/15 pb-5 pt-4">
            <div className="min-w-0">
              <dt className="truncate text-[0.82rem] text-white/70">From {place.name.split(',')[0]}</dt>
              <dd className="mt-0.5 text-[1.05rem] font-semibold tabular-nums">{Math.round(bearing!)}° {compassPoint(bearing!)}</dd>
            </div>
            <div className="text-right">
              <dt className="text-[0.82rem] text-white/70">To the Kaaba</dt>
              <dd className="mt-0.5 text-[1.05rem] font-semibold tabular-nums">
                {Math.round(distanceToKaabaKm(place.lat, place.lng)).toLocaleString('en')} km
              </dd>
            </div>
            {problem && !locating && (
              <p className="col-span-2 mt-3 text-[0.82rem] text-white/75">
                Using your saved location. {problem === 'denied' ? 'Allow location in your phone’s settings' : 'Switch on location (GPS)'} to update it.
              </p>
            )}
          </dl>
        </main>
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <p className="text-[1.45rem] font-semibold leading-tight">{locating ? 'Finding where you are' : 'Where are you?'}</p>
          <p className="mt-2 max-w-[19rem] text-[0.95rem] leading-relaxed text-white/75">
            {problem === 'denied'
              ? 'The Qibla depends on your location. Allow it here, or in your phone’s settings for this app.'
              : problem === 'unavailable'
              ? 'Your phone could not find its position. Switch on location (GPS) and try again.'
              : 'The Qibla is worked out on your phone from your location.'}
          </p>
          {!locating && <button type="button" onClick={locate} className="qibla-action mt-6">Use my location</button>}
        </main>
      )}
    </div>
  );
}
