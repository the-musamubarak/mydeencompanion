import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

/** A place name for coordinates, for showing "Abuja, FCT, Nigeria" instead of numbers. */
export interface ReverseLocation {
  city?: string;
  state?: string;
  country?: string;
  name: string;
}

/**
 * Looks up the city with an outside service (BigDataCloud). Only a position rounded to about 1 km is sent: enough to
 * find the city. The exact position stays on the phone. The privacy policy describes this; keep the two in step.
 */
const roughly = (degrees: number) => degrees.toFixed(2);

export async function reverseGeocode(latitude: number, longitude: number): Promise<ReverseLocation | null> {
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${roughly(latitude)}&longitude=${roughly(longitude)}&localityLanguage=en`,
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

export type LocationError = 'denied' | 'unavailable';

/**
 * Asks for location permission (the system pop-up, once) and reads the position.
 * Throws 'denied' when the person says no, 'unavailable' when GPS is off or times out.
 */
export async function getDeviceCoords(): Promise<{ lat: number; lng: number }> {
  if (Capacitor.isNativePlatform()) {
    // Some platforms report 'limited' (approximate location), which the plugin's types do not list
    const allowed = (status: string) => status === 'granted' || status === 'limited';
    let permission;
    // Someone who chose "approximate" is not asked again: within 2 km is plenty for prayer times and the Qibla
    const any = (p: { location: string; coarseLocation: string }) => allowed(p.location) || allowed(p.coarseLocation);
    try {
      permission = await Geolocation.checkPermissions();
      if (!any(permission)) permission = await Geolocation.requestPermissions();
    } catch {
      throw 'unavailable' as LocationError; // location services are switched off
    }
    if (!any(permission)) throw 'denied' as LocationError;
    try {
      const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: allowed(permission.location), timeout: 15000, maximumAge: 0 });
      return { lat: p.coords.latitude, lng: p.coords.longitude };
    } catch {
      throw 'unavailable' as LocationError;
    }
  }
  if (!navigator.geolocation) throw 'unavailable' as LocationError;
  return new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => reject((e.code === e.PERMISSION_DENIED ? 'denied' : 'unavailable') as LocationError),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    )
  );
}
