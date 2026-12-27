import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Check, Loader2 } from 'lucide-react';
import { AlarmIcon, LocationIcon, ReminderIcon, type AppIcon } from '@/components/icons/AppIcons';
import type { UserSettings } from '@/hooks/useLocalStorage';
import { getDeviceCoords, reverseGeocode, type LocationError } from '@/services/location';
import { exactAlarmsAllowed, getNotificationPermission, requestExactAlarms, requestNotificationPermission } from '@/services/notifications';
import { cn } from '@/lib/utils';

type Status = 'idle' | 'asking' | 'granted' | 'denied' | 'unavailable';

interface Props {
  settings: UserSettings;
  onUpdateSettings: (update: (prev: UserSettings) => UserSettings) => void;
  onDone: () => void;
}

/**
 * First run, straight after the name: asks for location (prayer times, Qibla) and notifications (adhan, azkar and
 * Quran reminders), each with its reason, so everything is set up and accurate from the start. On Android 12+ it
 * also offers exact alarms, so the adhan rings at the minute. Every permission can be skipped and turned on later.
 */
export function PermissionsSetup({ settings, onUpdateSettings, onDone }: Props) {
  const [location, setLocation] = useState<Status>('idle');
  const [place, setPlace] = useState('');
  const [notify, setNotify] = useState<Status>('idle');
  const [exact, setExact] = useState<Status>('idle');
  const isAndroid = Capacitor.getPlatform() === 'android';

  // Reflect anything already allowed (a reinstall, or permission given in system settings)
  useEffect(() => {
    void getNotificationPermission().then((p) => {
      if (p === 'granted') {
        setNotify('granted');
        onUpdateSettings((prev) => (prev.prayerNotifications ? prev : { ...prev, prayerNotifications: true }));
      }
      else if (p === 'denied') setNotify('denied');
    });
    if (isAndroid) void exactAlarmsAllowed().then((ok) => ok && setExact('granted'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAndroid]);

  const askLocation = async () => {
    setLocation('asking');
    try {
      const { lat, lng } = await getDeviceCoords();
      const coordinateName = `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`;
      onUpdateSettings((prev) => ({ ...prev, cachedLocation: { lat, lng, name: coordinateName } }));
      setPlace(coordinateName);
      setLocation('granted');
      const found = await reverseGeocode(lat, lng);
      if (found) {
        setPlace(found.city ? `${found.city}${found.country ? `, ${found.country}` : ''}` : found.name);
        onUpdateSettings((prev) => ({ ...prev, cachedLocation: { lat, lng, name: found.name, city: found.city, state: found.state, country: found.country } }));
      }
    } catch (e) {
      setLocation((e as LocationError) === 'denied' ? 'denied' : 'unavailable');
    }
  };

  const askNotifications = async () => {
    setNotify('asking');
    const ok = await requestNotificationPermission();
    setNotify(ok ? 'granted' : 'denied');
    if (ok) onUpdateSettings((prev) => ({ ...prev, prayerNotifications: true }));
  };

  const askExact = async () => {
    setExact('asking');
    setExact((await requestExactAlarms()) ? 'granted' : 'idle');
  };

  const pending = location === 'idle' || notify === 'idle';
  const busy = location === 'asking' || notify === 'asking' || exact === 'asking';

  // One tap asks for both, one system pop-up after the other
  const allowAll = async () => {
    if (location === 'idle') await askLocation();
    if (notify === 'idle') await askNotifications();
  };

  return (
    <main className="flex min-h-screen flex-col bg-background px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col">
        <header>
          <p className="text-[0.95rem] text-muted-foreground">Assalamu alaikum, {settings.name}</p>
          <h1 className="mt-1 text-[1.75rem] font-semibold leading-tight tracking-tight text-violet-deep">Let’s set things up</h1>
          <p className="mt-2 text-[0.93rem] leading-relaxed text-muted-foreground">
            Two quick permissions, so your prayer times, Qibla and reminders are accurate from today.
          </p>
        </header>

        <ul className="mt-7 space-y-3">
          <PermissionRow
            icon={LocationIcon}
            title="Location"
            why="Prayer times and the Qibla direction for where you are. Only your approximate area is sent, to look up your city’s name."
            status={location}
            done={place ? `Set to ${place}` : 'Allowed'}
            deniedText="Not allowed. Prayer times and the Qibla need your location: tap Try again, or allow it later in the phone’s settings."
            unavailableText="Couldn’t find you. Check that location (GPS) is switched on, then try again."
            onAllow={askLocation}
          />
          <PermissionRow
            icon={ReminderIcon}
            title="Notifications"
            why="The adhan at each prayer, even when your phone is on silent, and gentle reminders for morning and evening azkar and your daily Quran."
            status={notify}
            done="Adhan and reminders are on"
            deniedText="Not allowed. You can turn notifications on later in the phone’s settings."
            onAllow={askNotifications}
          />
          {isAndroid && notify === 'granted' && (
            <PermissionRow
              icon={AlarmIcon}
              title="On-time adhan"
              why="Lets the adhan ring at the exact minute. Android opens a settings page: switch on “Allow” for My Deen Companion, then come back."
              status={exact}
              done="The adhan will ring on time"
              allowLabel="Open"
              onAllow={askExact}
              optional
            />
          )}
        </ul>

        <div className="mt-auto pt-8">
          <button
            type="button"
            disabled={busy}
            onClick={pending ? allowAll : onDone}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#F9B091] text-[1.05rem] font-semibold text-[#240F4F] shadow-[0_12px_24px_-12px_rgba(240,130,90,.9)] transition-transform active:scale-[0.99] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F9B091]/50"
          >
            {busy && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
            {pending ? 'Allow and continue' : 'Start using the app'}
          </button>
          {pending && (
            <button
              type="button"
              onClick={onDone}
              disabled={busy}
              className="mt-2 h-12 w-full rounded-full text-[0.95rem] font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Not now
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

function PermissionRow(p: {
  icon: AppIcon;
  title: string;
  why: string;
  status: Status;
  done: string;
  deniedText?: string;
  unavailableText?: string;
  allowLabel?: string;
  optional?: boolean;
  onAllow: () => void;
}) {
  const Icon = p.icon;
  const granted = p.status === 'granted';
  const problem = p.status === 'denied' ? p.deniedText : p.status === 'unavailable' ? p.unavailableText : undefined;
  return (
    <li className={cn('rounded-[1.25rem] border p-4 transition-colors', granted ? 'border-primary/30 bg-lapis-soft/60' : 'border-border bg-card')}>
      <div className="flex items-start gap-3.5">
        <span className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-[0.9rem]', granted ? 'kit-gradient' : 'bg-lapis-soft text-lapis')}>
          {granted ? <Check className="h-6 w-6" aria-hidden="true" /> : <Icon className="h-[26px] w-[26px]" aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[1.02rem] font-semibold text-foreground">
              {p.title}
              {p.optional && <span className="ml-1.5 text-[0.75rem] font-normal text-muted-foreground">optional</span>}
            </h2>
            {!granted && (
              <button
                type="button"
                onClick={p.onAllow}
                disabled={p.status === 'asking'}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-[0.85rem] font-semibold text-primary-foreground disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {p.status === 'asking' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {p.status === 'denied' || p.status === 'unavailable' ? 'Try again' : p.allowLabel ?? 'Allow'}
              </button>
            )}
          </div>
          <p className="mt-1 text-[0.85rem] leading-relaxed text-muted-foreground" role={granted || problem ? 'status' : undefined}>
            {granted ? <span className="font-medium text-primary">{p.done}</span> : problem ?? p.why}
          </p>
        </div>
      </div>
    </li>
  );
}
