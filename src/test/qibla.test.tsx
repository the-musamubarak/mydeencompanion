import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { QiblaPage } from '@/components/QiblaPage';
import { turnBetween } from '@/hooks/useCompass';
import { defaultSettings } from '@/hooks/useLocalStorage';
import { compassPoint, distanceToKaabaKm, isFacing, qiblaBearing } from '@/services/qibla';

describe('Qibla', () => {
  it('points the right way from cities around the world', () => {
    // [lat, lng, bearing from true north, rough distance in km]
    const cities: [number, number, number, number][] = [
      [51.5074, -0.1278, 119, 4790], // London
      [40.7128, -74.006, 58.5, 10300], // New York
      [-6.2088, 106.8456, 295, 7900], // Jakarta
    ];
    for (const [lat, lng, bearing, km] of cities) {
      expect(Math.abs(qiblaBearing(lat, lng) - bearing)).toBeLessThan(1);
      expect(Math.abs(distanceToKaabaKm(lat, lng) - km)).toBeLessThan(100);
    }
  });

  it('turns the short way, also across north', () => {
    expect(turnBetween(350, 10)).toBe(20);
    expect(turnBetween(10, 350)).toBe(-20);
    expect(turnBetween(90, 63)).toBe(-27);
  });

  it('vibrates once on arrival: a small shake neither ends nor repeats it', () => {
    let facing = false;
    let buzzes = 0;
    for (const turn of [30, 10, 4, 2.9, 3.5, -4, 2, 6.9, -1, 8, 5, 2]) {
      const now = isFacing(turn, facing);
      if (now && !facing) buzzes++;
      facing = now;
    }
    expect(buzzes).toBe(2); // at 2.9, and again only after really turning away (8)
  });

  it('names the compass point', () => {
    expect([0, 63, 119, 295, 359].map(compassPoint)).toEqual(['north', 'north-east', 'south-east', 'north-west', 'north']);
  });

  it('asks for the location instead of guessing one', () => {
    const html = renderToString(<MemoryRouter><QiblaPage settings={defaultSettings} onUpdateSettings={() => {}} /></MemoryRouter>);
    expect(html).toContain('Use my location');
    expect(html).not.toContain('km');
  });
});
