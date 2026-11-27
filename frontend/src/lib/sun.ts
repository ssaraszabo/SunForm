import { getPosition } from 'suncalc';
import { DateTime } from 'luxon';
import type { SimulationSettings, Vec3 } from '../types/scene';

export interface SunState {
  direction: Vec3;        //unit vector from scene origin TOWARD the sun
  altitudeDeg: number;    //above horizon; <= 0 means night
  bearingDeg: number;     //compass bearing: 0 = N, 90 = E, 180 = S, 270 = W
  isUp: boolean;
}

//"2026-06-21" + "13:30" in an IANA timezone -> real instant
export function toInstant(date: string, time: string, timezone: string): Date {
  const dt = DateTime.fromISO(`${date}T${time}`, { zone: timezone });
  if (!dt.isValid) throw new Error(`Invalid date/time: ${date} ${time} ${timezone}`);
  return dt.toJSDate();
}

export function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToHhmm(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getSunState(settings: SimulationSettings, time: string): SunState {
  const { latitude, longitude, timezone } = settings.location;
  const instant = toInstant(settings.date, time, timezone);

  //suncalc 2.x: altitude and azimuth are in DEGREES
  //azimuth is measured clockwise from NORTH (0 = N, 90 = E, 180 = S, 270 = W)
  const pos = getPosition(instant, latitude, longitude);
  const altitudeDeg = pos.altitude;
  const bearingDeg = ((pos.azimuth % 360) + 360) % 360;

  const altitudeRad = (altitudeDeg * Math.PI) / 180;
  //compass bearing -> scene angle. Scene -Z has bearing northAngleDeg.
  const sceneAngle = ((bearingDeg - settings.northAngleDeg) * Math.PI) / 180;
  const cosAlt = Math.cos(altitudeRad);

  return {
    direction: {
      x: cosAlt * Math.sin(sceneAngle),
      y: Math.sin(altitudeRad),
      z: -cosAlt * Math.cos(sceneAngle),
    },
    altitudeDeg,
    bearingDeg,
    isUp: altitudeDeg > 0,
  };
}