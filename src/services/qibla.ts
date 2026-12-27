import { Coordinates, Qibla } from 'adhan';

const KAABA = { lat: 21.4225, lng: 39.8262 };
const rad = (d: number) => (d * Math.PI) / 180;

/** Degrees clockwise from true north to the Kaaba, along the shortest path over the earth. */
export const qiblaBearing = (lat: number, lng: number) => Qibla(new Coordinates(lat, lng));

export function distanceToKaabaKm(lat: number, lng: number): number {
  const a =
    Math.sin(rad(KAABA.lat - lat) / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.sin(rad(KAABA.lng - lng) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
export const compassPoint = (bearing: number) => POINTS[Math.round((((bearing % 360) + 360) % 360) / 45) % 8];

/**
 * Whether the phone faces the Qibla. It counts as facing within 3 degrees and stays so until 7 degrees away, so a
 * slightly shaking hand does not switch it on and off (and vibrate again and again).
 */
export const isFacing = (turn: number, wasFacing: boolean) => Math.abs(turn) <= (wasFacing ? 7 : 3);
