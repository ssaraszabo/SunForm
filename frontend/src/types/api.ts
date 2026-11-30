import type { SceneGeometry, SimulationSettings } from './scene';

export interface Project {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DesignVariant {
  id: string;
  projectId: string;
  name: string;
  description: string | null;
  versionNumber: number;
  geometry: string | null;   //JSON string, use parseGeometry()
  settings: string | null;   //-||- parseSettings()
  createdAt: string;
  updatedAt: string;
}

export interface DesignVariantRequest {
  name: string;
  description?: string;
  geometry?: string;
  settings?: string;
}

export function toVariantRequest(
  name: string,
  geometry: SceneGeometry,
  settings: SimulationSettings,
  description?: string,
): DesignVariantRequest {
  return {
    name,
    description,
    geometry: JSON.stringify(geometry),
    settings: JSON.stringify(settings),
  };
}