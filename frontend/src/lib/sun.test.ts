import { describe, it, expect } from 'vitest';
import { getSunState } from './sun';
import { createDefaultSettings } from '../types/scene';

const cases = [
  { date: '2026-12-21', time: '09:30', azimuth: 139.41, elevation: 9.48 },
  { date: '2026-12-21', time: '12:30', azimuth: 180.66, elevation: 20.06 },
  { date: '2026-12-21', time: '15:00', azimuth: 215.49, elevation: 12.07 },
  { date: '2026-06-21', time: '07:00', azimuth: 68.92, elevation: 12.53 },
  { date: '2026-06-21', time: '13:30', azimuth: 181.66, elevation: 66.67 },
  { date: '2026-06-21', time: '19:00', azimuth: 281.98, elevation: 21.4 },
];

describe('getSunState vs NOAA (Cluj-Napoca)', () => {
  for (const c of cases) {
    it(`${c.date} ${c.time}`, () => {
      const s = getSunState({ ...createDefaultSettings(), date: c.date }, c.time);
      expect(Math.abs(s.altitudeDeg - c.elevation)).toBeLessThan(1);
      expect(Math.abs(s.bearingDeg - c.azimuth)).toBeLessThan(1);
    });
  }
});