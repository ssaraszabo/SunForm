import { SCHEMA_VERSION, createDefaultSettings } from '../types/scene';
import type { SceneGeometry } from '../types/scene';

export const sampleGeometry: SceneGeometry = {
  schemaVersion: SCHEMA_VERSION,
  objects: [
    {
      id: 'house-1',
      name: 'Main house',
      kind: 'building',
      position: { x: 0, y: 0, z: 0 },
      size: { width: 10, height: 6, depth: 8 },
      rotationY: 0,
      color: '#e8dcc4',
    },
    {
      id: 'neighbour-1',
      name: 'Neighbour (south)',
      kind: 'obstacle',
      position: { x: 2, y: 0, z: 14 },
      size: { width: 12, height: 12, depth: 9 },
      rotationY: 15,
      color: '#b0b0b0',
    },
  ],
};

export const sampleSettings = { ...createDefaultSettings(), date: '2026-12-21' };