import { useMemo, useState } from 'react';
import type { AnalysisPoint, SceneGeometry, SimulationSettings, Vec3 } from '../types/scene';
import { analyzePoint } from '../lib/analysis';

interface Props {
  geometry: SceneGeometry;
  settings: SimulationSettings;
  onChange: (points: AnalysisPoint[]) => void;
}

const FACINGS: Record<string, Vec3> = {
  'Up (roof / ground)': { x: 0, y: 1, z: 0 },
  'Faces +Z (south at north angle 0)': { x: 0, y: 0, z: 1 },
  'Faces -Z (north)': { x: 0, y: 0, z: -1 },
  'Faces +X (east)': { x: 1, y: 0, z: 0 },
  'Faces -X (west)': { x: -1, y: 0, z: 0 },
};

const box: React.CSSProperties = {
  position: 'absolute', top: 70, left: 16, zIndex: 10, width: 300, maxHeight: '60vh',
  overflowY: 'auto', background: 'rgba(255,255,255,0.92)', padding: 12, borderRadius: 8,
  fontFamily: 'system-ui, sans-serif', fontSize: 13, color: '#222',
  display: 'flex', flexDirection: 'column', gap: 8,
};
const num: React.CSSProperties = { width: 52 };

export function AnalysisPanel({ geometry, settings, onChange }: Props) {
  const points = geometry.analysisPoints ?? [];
  const [x, setX] = useState('0');
  const [y, setY] = useState('2');
  const [z, setZ] = useState('4');
  const [facing, setFacing] = useState('Faces +Z (south at north angle 0)');

  const results = useMemo(
    () => points.map((p) => ({ p, r: analyzePoint(p, geometry, settings) })),
    [points, geometry, settings],
  );

  function add() {
    const nx = parseFloat(x), ny = parseFloat(y), nz = parseFloat(z);
    if (![nx, ny, nz].every(Number.isFinite)) return;
    onChange([
      ...points,
      {
        id: crypto.randomUUID(),
        name: `Point ${points.length + 1}`,
        position: { x: nx, y: ny, z: nz },
        normal: FACINGS[facing],
      },
    ]);
  }

  return (
    <div style={box}>
      <strong>Sunlight analysis</strong>

      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        x<input style={num} type="number" value={x} onChange={(e) => setX(e.target.value)} />
        y<input style={num} type="number" value={y} onChange={(e) => setY(e.target.value)} />
        z<input style={num} type="number" value={z} onChange={(e) => setZ(e.target.value)} />
      </div>
      <select value={facing} onChange={(e) => setFacing(e.target.value)}>
        {Object.keys(FACINGS).map((k) => <option key={k}>{k}</option>)}
      </select>
      <button onClick={add}>Add analysis point</button>

      {results.length === 0 && <span style={{ color: '#666' }}>No points yet.</span>}

      {results.map(({ p, r }) => (
        <div key={p.id} style={{ borderTop: '1px solid #ddd', paddingTop: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <strong>{p.name}</strong>
            <button onClick={() => onChange(points.filter((q) => q.id !== p.id))}>✕</button>
          </div>
          <div style={{ color: '#666' }}>
            ({p.position.x}, {p.position.y}, {p.position.z})
          </div>
          <div>
            <strong>{r.sunlitHours.toFixed(1)} h</strong> direct sun
            {r.firstSun && ` · ${r.firstSun}–${r.lastSun}`}
          </div>
          <div style={{ display: 'flex', height: 10, marginTop: 4 }} title="sun (yellow) / shade (grey) over the time range">
            {r.samples.map((s) => (
              <div key={s.time} style={{ flex: 1, background: s.sunlit ? '#f5b800' : '#c9c9c9' }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}