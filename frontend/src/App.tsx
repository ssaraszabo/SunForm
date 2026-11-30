import { useEffect, useRef, useState } from 'react';
import { SceneView } from './components/SceneView';
import { SettingsPanel } from './components/SettingsPanel';
import { AnalysisPanel } from './components/AnalysisPanel';
import { ObjectPanel } from './components/ObjectPanel';
import { api } from './api/client';
import { sampleGeometry, sampleSettings } from './data/sampleScene';
import { parseGeometry, parseSettings } from './types/scene';
import type {
  AnalysisPoint,
  BoxObject,
  SceneGeometry,
  SimulationSettings,
} from './types/scene';
import { toVariantRequest } from './types/api';
import type { DesignVariant, Project } from './types/api';

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

export default function App() {
  const [project, setProject] = useState<Project | null>(null);
  const [variants, setVariants] = useState<DesignVariant[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [geometry, setGeometry] = useState<SceneGeometry | null>(null);
  const [settings, setSettings] = useState<SimulationSettings | null>(null); // working copy
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  //make a variant the active one and load its data into the working copy
  function select(v: DesignVariant) {
    try {
      setGeometry(parseGeometry(v.geometry));
      setSettings(parseSettings(v.settings));
      setSelectedId(v.id);
      setSelectedObjectId(null);
      setDirty(false);
    } catch (e) {
      setError(message(e));
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      try {
        const projects = await api.listProjects();
        const proj =
          projects[0] ?? (await api.createProject('Demo project', 'Created by the app'));
        let vs = await api.listVariants(proj.id);
        if (vs.length === 0) {
          vs = [
            await api.createVariant(
              proj.id,
              toVariantRequest('Sample variant', sampleGeometry, sampleSettings),
            ),
          ];
        }
        setProject(proj);
        setVariants(vs);
        select(vs[0]);
      } catch (e) {
        setError(message(e));
      }
    })();
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const variant = variants.find((v) => v.id === selectedId) ?? null;

  function changeSettings(next: SimulationSettings) {
    setSettings(next);
    setDirty(true);
  }

  function changePoints(points: AnalysisPoint[]) {
    if (!geometry) return;
    setGeometry({ ...geometry, analysisPoints: points });
    setDirty(true);
  }

  function changeObjects(objects: BoxObject[]) {
    if (!geometry) return;
    setGeometry({ ...geometry, objects });
    setDirty(true);
  }

  function switchVariant(id: string) {
    if (dirty && !window.confirm('Discard unsaved changes?')) return;
    const v = variants.find((x) => x.id === id);
    if (v) select(v);
  }

  async function save() {
    if (!project || !variant || !geometry || !settings) return;
    try {
      const updated = await api.updateVariant(
        project.id,
        variant.id,
        toVariantRequest(variant.name, geometry, settings, variant.description ?? undefined),
      );
      setVariants((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      setDirty(false);
    } catch (e) {
      window.alert('Save failed: ' + message(e));
    }
  }

  async function saveAsNew() {
    if (!project || !geometry || !settings) return;
    try {
      const nextNumber = Math.max(0, ...variants.map((v) => v.versionNumber)) + 1;
      const created = await api.createVariant(
        project.id,
        toVariantRequest(`Variant ${nextNumber}`, geometry, settings),
      );
      setVariants((prev) => [...prev, created]);
      select(created);
    } catch (e) {
      window.alert('Save failed: ' + message(e));
    }
  }

  async function remove() {
    if (!project || !variant || variants.length <= 1) return;
    if (!window.confirm(`Delete "${variant.name}"?`)) return;
    try {
      await api.deleteVariant(project.id, variant.id);
      const rest = variants.filter((v) => v.id !== variant.id);
      setVariants(rest);
      select(rest[0]);
    } catch (e) {
      window.alert('Delete failed: ' + message(e));
    }
  }

  if (error) return <p style={{ padding: 16, color: 'crimson' }}>Error: {error}</p>;
  if (!project || !variant || !geometry || !settings) {
    return <p style={{ padding: 16 }}>Loading…</p>;
  }

  return (
    <>
      <div
        style={{
          position: 'absolute', top: 16, left: 16, zIndex: 10, display: 'flex', gap: 8,
          alignItems: 'center', background: 'rgba(255,255,255,0.92)', padding: 8,
          borderRadius: 8, fontFamily: 'system-ui, sans-serif', fontSize: 14, color: '#222',
        }}
      >
        <strong>{project.name}</strong>
        <select value={selectedId ?? ''} onChange={(e) => switchVariant(e.target.value)}>
          {variants.map((v) => (
            <option key={v.id} value={v.id}>
              v{v.versionNumber} · {v.name}
            </option>
          ))}
        </select>
        <button onClick={save} disabled={!dirty}>Save</button>
        <button onClick={saveAsNew}>Save as new</button>
        <button onClick={remove} disabled={variants.length <= 1}>Delete</button>
        {dirty && <span style={{ color: '#b45309' }}>● unsaved</span>}
      </div>

      <SettingsPanel key={selectedId} settings={settings} onChange={changeSettings} />
      <ObjectPanel
        objects={geometry.objects}
        selectedId={selectedObjectId}
        onSelect={setSelectedObjectId}
        onChange={changeObjects}
      />
      <AnalysisPanel geometry={geometry} settings={settings} onChange={changePoints} />
      <SceneView
        key={selectedId}
        geometry={geometry}
        settings={settings}
        points={geometry.analysisPoints}
        selectedId={selectedObjectId}
        onSelect={setSelectedObjectId}
      />
    </>
  );
}