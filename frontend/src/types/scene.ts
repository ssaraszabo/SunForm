export const SCHEMA_VERSION = 1;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface BoxObject {
  id: string;                       //stable id,
  name: string;
  kind: 'building' | 'obstacle';    //neighbouring building, wall, etc.
  position: Vec3;                   //center of the base, meters
  size: {
    width: number;                  //X
    height: number;                 //Y
    depth: number;                  //Z
  };
  rotationY: number;                //degrees, around the vertical axis
  color?: string;                   //optional hex
}

export interface AnalysisPoint {
  id: string;
  name: string;
  position: Vec3;   //meters
  normal: Vec3;     //direction the surface faces, e.g. {0,1,0} = roof/ground, {0,0,1} = faces +Z
}

//DesignVariant.geometry
export interface SceneGeometry {
  schemaVersion: typeof SCHEMA_VERSION;
  objects: BoxObject[];
  analysisPoints?: AnalysisPoint[];
}

//DesignVariant.settings
export interface SimulationSettings {
  schemaVersion: typeof SCHEMA_VERSION;
  location: {
    latitude: number;          //-90..90
    longitude: number;         //-180..180
    timezone: string;          //IANA name
  };
  //compass bearing of the scene's -Z axis. 0 = -Z points is true north.
  northAngleDeg: number;
  date: string;                //"YYYY-MM-DD" (local date)
  timeRange: {
    start: string;             //"HH:mm" local time
    end: string;               //"HH:mm" local time
    stepMinutes: number;       //sampling interval
  };
}

export function createEmptyGeometry(): SceneGeometry {
  return { schemaVersion: SCHEMA_VERSION, objects: [] };
}

export function createDefaultSettings(): SimulationSettings {
  return {
    schemaVersion: SCHEMA_VERSION,
    location: { latitude: 46.77, longitude: 23.6, timezone: 'Europe/Bucharest' },
    northAngleDeg: 0,
    date: '2026-06-21',
    timeRange: { start: '06:00', end: '20:00', stepMinutes: 30 },
  };
}

export function parseGeometry(raw: string | null): SceneGeometry {
  if (!raw) return createEmptyGeometry();
  const data = JSON.parse(raw);
  if (data?.schemaVersion !== SCHEMA_VERSION || !Array.isArray(data.objects)) {
    throw new Error('Unsupported or invalid geometry JSON');
  }
  return data as SceneGeometry;
}

export function parseSettings(raw: string | null): SimulationSettings {
  if (!raw) return createDefaultSettings();
  const data = JSON.parse(raw);
  if (data?.schemaVersion !== SCHEMA_VERSION || !data.location || !data.timeRange) {
    throw new Error('Unsupported or invalid settings JSON');
  }
  return data as SimulationSettings;
}