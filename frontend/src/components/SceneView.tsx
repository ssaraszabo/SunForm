import { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { MathUtils } from 'three';
import type { SceneGeometry, SimulationSettings, BoxObject } from '../types/scene';
import { getSunState, hhmmToMinutes, minutesToHhmm } from '../lib/sun';
import type { AnalysisPoint } from '../types/scene';
import { isPointSunlit } from '../lib/analysis';

function Box({ obj, selected, onSelect }: { obj: BoxObject; selected: boolean; onSelect: () => void }) {
  const { width, height, depth } = obj.size;
  return (
    <mesh
      position={[obj.position.x, obj.position.y + height / 2, obj.position.z]}
      rotation={[0, MathUtils.degToRad(obj.rotationY), 0]}
      castShadow
      receiveShadow
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
    >
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial
        color={obj.color ?? (obj.kind === 'building' ? '#e8dcc4' : '#b0b0b0')}
        emissive={selected ? '#2563eb' : '#000000'}
        emissiveIntensity={selected ? 0.45 : 0}
      />
    </mesh>
  );
}

interface Props {
  geometry: SceneGeometry;
  settings: SimulationSettings;
  points?: AnalysisPoint[];
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
}

export function SceneView({ geometry, settings, points = [], selectedId = null, onSelect }: Props) {
  const startMin = hhmmToMinutes(settings.timeRange.start);
  const endMin = hhmmToMinutes(settings.timeRange.end);
  const step = settings.timeRange.stepMinutes;

  const [minutes, setMinutes] = useState(Math.round((startMin + endMin) / 2 / step) * step);
  const current = Math.min(Math.max(minutes, startMin), endMin);
  const time = minutesToHhmm(current);
  const sun = useMemo(() => getSunState(settings, time), [settings, time]);

  const sunDistance = 60;
  const lightPos: [number, number, number] = [
    sun.direction.x * sunDistance,
    sun.direction.y * sunDistance,
    sun.direction.z * sunDistance,
  ];

  return (
    <div style={{ height: '100vh', position: 'relative' }}>
      <Canvas shadows camera={{ position: [25, 20, 30], fov: 50 }}>
        <color attach="background" args={[sun.isUp ? '#cfe6f7' : '#10162a']} />
        <ambientLight intensity={sun.isUp ? 0.35 : 0.1} />
        <directionalLight
          position={lightPos}
          intensity={sun.isUp ? 2.2 : 0}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-40}
          shadow-camera-right={40}
          shadow-camera-top={40}
          shadow-camera-bottom={-40}
          shadow-camera-near={1}
          shadow-camera-far={200}
        />

        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[200, 200]} />
          <meshStandardMaterial color="#8fae7a" />
        </mesh>
        <gridHelper args={[200, 100, '#5c7a4a', '#7a9966']} position={[0, 0.01, 0]} />

        {geometry.objects.map((o) => (
          <Box key={o.id} obj={o} selected={o.id === selectedId} onSelect={() => onSelect?.(o.id)} />
        ))}

                {points.map((p) => (
          <mesh key={p.id} position={[p.position.x, p.position.y, p.position.z]}>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshBasicMaterial color={isPointSunlit(p, geometry.objects, sun) ? '#ffd400' : '#222222'} />
          </mesh>
        ))}

        <OrbitControls target={[0, 3, 5]} maxPolarAngle={Math.PI / 2 - 0.02} />
      </Canvas>

      <div
        style={{
          position: 'absolute', left: 16, bottom: 16, right: 16,
          background: 'rgba(255,255,255,0.9)', padding: 12, borderRadius: 8,
          fontFamily: 'system-ui, sans-serif', fontSize: 14, color: '#222',
        }}
      >
        <div>
          <strong>{settings.date}</strong> · {time} ({settings.location.timezone}) ·
          sun altitude {sun.altitudeDeg.toFixed(1)}° · bearing {sun.bearingDeg.toFixed(0)}°
          {!sun.isUp && ' · below horizon'}
        </div>
        <input
          type="range"
          min={startMin}
          max={endMin}
          step={step}
          value={current}
          onChange={(e) => setMinutes(Number(e.target.value))}
          style={{ width: '100%' }}
        />
      </div>
    </div>
  );
}