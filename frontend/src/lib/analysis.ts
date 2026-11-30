import type { AnalysisPoint, BoxObject, SceneGeometry, SimulationSettings, Vec3 } from '../types/scene';
import { getSunState, hhmmToMinutes, minutesToHhmm } from './sun';
import type { SunState } from './sun';

//does a ray from `origin` along `dir` hit the (yaw-rotated) box? S
//slab method in box local space
function rayHitsBox(origin: Vec3, dir: Vec3, box: BoxObject): boolean {
  const rad = (box.rotationY * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);

  //world -> box-local (box center, undo yaw)
  const rx = origin.x - box.position.x;
  const ry = origin.y - (box.position.y + box.size.height / 2);
  const rz = origin.z - box.position.z;
  const o = [rx * c - rz * s, ry, rx * s + rz * c];
  const d = [dir.x * c - dir.z * s, dir.y, dir.x * s + dir.z * c];
  const half = [box.size.width / 2, box.size.height / 2, box.size.depth / 2];

  let tMin = 0;
  let tMax = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      if (Math.abs(o[i]) > half[i]) return false; //parallel and outside this slab
    } else {
      let t1 = (-half[i] - o[i]) / d[i];
      let t2 = (half[i] - o[i]) / d[i];
      if (t1 > t2) [t1, t2] = [t2, t1];
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return false;
    }
  }
  return true;
}

export function isPointSunlit(point: AnalysisPoint, objects: BoxObject[], sun: SunState): boolean {
  if (!sun.isUp) return false;
  const n = point.normal;
  const facing = n.x * sun.direction.x + n.y * sun.direction.y + n.z * sun.direction.z;
  if (facing <= 0.0001) return false; //sun is behind the surface

  //start slightly in front of the surface -> box it sits on doesn't block it
  const origin: Vec3 = {
    x: point.position.x + n.x * 0.05,
    y: point.position.y + n.y * 0.05,
    z: point.position.z + n.z * 0.05,
  };
  return !objects.some((b) => rayHitsBox(origin, sun.direction, b));
}

export interface PointResult {
  sunlitHours: number;
  firstSun: string | null;
  lastSun: string | null;
  samples: { time: string; sunlit: boolean }[];
}

//each sample at time t represents the interval [t, t + step) within [start, end)
export function analyzePoint(
  point: AnalysisPoint,
  geometry: SceneGeometry,
  settings: SimulationSettings,
): PointResult {
  const { start, end, stepMinutes } = settings.timeRange;
  const samples: PointResult['samples'] = [];

  for (let m = hhmmToMinutes(start); m < hhmmToMinutes(end); m += stepMinutes) {
    const time = minutesToHhmm(m);
    const sun = getSunState(settings, time);
    samples.push({ time, sunlit: isPointSunlit(point, geometry.objects, sun) });
  }

  const lit = samples.filter((s) => s.sunlit);
  return {
    sunlitHours: (lit.length * stepMinutes) / 60,
    firstSun: lit[0]?.time ?? null,
    lastSun: lit.length ? lit[lit.length - 1].time : null,
    samples,
  };
}