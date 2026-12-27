import { useEffect, useRef, useState } from 'react';
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { Haptics } from '@capacitor/haptics';

interface Reading {
  heading: number;
  needsCalibration: boolean;
}
interface CompassPlugin {
  start(o: { lat?: number; lng?: number }): Promise<{ available: boolean }>;
  stop(): Promise<void>;
  buzz(): Promise<void>;
  addListener(event: 'heading', cb: (r: Reading) => void): Promise<PluginListenerHandle>;
}
const Compass = registerPlugin<CompassPlugin>('Compass');

/** One firm buzz: felt with the phone flat in the hand, without looking at it. */
export const buzz = () => void (Capacitor.getPlatform() === 'android' ? Compass.buzz() : Haptics.vibrate({ duration: 250 })).catch(() => {});

type OrientationEvent = DeviceOrientationEvent & { webkitCompassHeading?: number };
interface IOSOrientationPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

/** 'ask' is iOS only: the compass there needs a tap before it may be read. */
export type CompassStatus = 'waiting' | 'on' | 'ask' | 'none';

/** The shortest way from one direction to another: -180 to 180 degrees, positive is clockwise. */
export const turnBetween = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/**
 * The way the phone faces, in degrees clockwise from north, smoothed.
 * Android uses the app's own compass (CompassPlugin.java), corrected to true north for the position given.
 */
export function useCompass(position: { lat: number; lng: number } | null) {
  const [heading, setHeading] = useState<number | null>(null);
  const [status, setStatus] = useState<CompassStatus>('waiting');
  const [needsCalibration, setNeedsCalibration] = useState(false);
  const smooth = useRef<number | null>(null);
  const shown = useRef<number | null>(null);
  const enable = useRef<() => void>(() => {});
  const lat = position?.lat;
  const lng = position?.lng;

  useEffect(() => {
    let stopped = false;
    const cleanup: (() => void)[] = [];

    const read = (raw: number) => {
      if (stopped || !Number.isFinite(raw)) return;
      const last = smooth.current;
      // Follow big turns quickly and small shakes slowly, so the dial is lively but still when held still
      const diff = last === null ? 0 : turnBetween(last, raw);
      const next = last === null ? raw : last + diff * Math.min(0.5, 0.08 + Math.abs(diff) / 60);
      smooth.current = (next + 360) % 360;
      if (shown.current === null || Math.abs(turnBetween(shown.current, smooth.current)) > 0.15) {
        shown.current = smooth.current;
        setHeading(smooth.current);
      }
      setStatus('on');
    };

    if (Capacitor.getPlatform() === 'android') {
      void (async () => {
        const handle = await Compass.addListener('heading', (r) => {
          read(r.heading);
          setNeedsCalibration(r.needsCalibration);
        });
        if (stopped) return void handle.remove();
        cleanup.push(() => void handle.remove(), () => void Compass.stop());
        const { available } = await Compass.start({ lat, lng });
        if (!available && !stopped) setStatus('none');
      })().catch(() => !stopped && setStatus('none'));
    } else {
      const onOrientation = (event: Event) => {
        const e = event as OrientationEvent;
        if (e.webkitCompassHeading !== undefined) return read(e.webkitCompassHeading);
        // Without a north reference, alpha counts from wherever the phone happened to start
        if (e.alpha === null || !(e.absolute || e.type === 'deviceorientationabsolute')) return;
        read((360 - e.alpha) % 360);
      };
      const listen = () => {
        for (const type of ['deviceorientationabsolute', 'deviceorientation']) window.addEventListener(type, onOrientation, true);
        cleanup.push(() => {
          for (const type of ['deviceorientationabsolute', 'deviceorientation']) window.removeEventListener(type, onOrientation, true);
        });
        const t = window.setTimeout(() => setStatus((s) => (s === 'waiting' ? 'none' : s)), 2500);
        cleanup.push(() => clearTimeout(t));
      };
      const permission = (window.DeviceOrientationEvent as unknown as IOSOrientationPermission | undefined)?.requestPermission;
      // Recent Chrome has requestPermission too, but only iOS needs it
      if (isIOS() && permission) {
        setStatus((s) => (s === 'on' ? s : 'ask'));
        enable.current = () =>
          void permission.call(window.DeviceOrientationEvent).then(
            (r) => {
              if (stopped) return;
              setStatus(r === 'granted' ? 'waiting' : 'none');
              if (r === 'granted') listen();
            },
            () => setStatus('none')
          );
      } else listen();
    }

    return () => {
      stopped = true;
      cleanup.forEach((f) => f());
    };
  }, [lat, lng]);

  return { heading, status, needsCalibration, enable: () => enable.current() };
}
