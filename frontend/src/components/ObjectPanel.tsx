import type { BoxObject } from '../types/scene';

interface Props {
  objects: BoxObject[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (objects: BoxObject[]) => void;
}

const panel: React.CSSProperties = {
  position: 'absolute', top: 290, right: 16, zIndex: 10, width: 230,
  maxHeight: '45vh', overflowY: 'auto',
  background: 'rgba(255,255,255,0.92)', padding: 12, borderRadius: 8,
  fontFamily: 'system-ui, sans-serif', fontSize: 13, color: '#222',
  display: 'flex', flexDirection: 'column', gap: 6,
};
const row: React.CSSProperties = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8,
};

function Field(props: { label: string; value: number; step?: number; min?: number; onCommit: (n: number) => void }) {
  return (
    <label style={row}>
      {props.label}
      <input
        style={{ width: 90 }}
        type="number"
        step={props.step ?? 0.5}
        defaultValue={props.value}
        onChange={(e) => {
          const n = parseFloat(e.target.value);
          if (!Number.isFinite(n)) return;
          if (props.min !== undefined && n < props.min) return;
          props.onCommit(n);
        }}
      />
    </label>
  );
}

export function ObjectPanel({ objects, selectedId, onSelect, onChange }: Props) {
  const selected = objects.find((o) => o.id === selectedId) ?? null;

  function update(patch: Partial<BoxObject>) {
    if (!selected) return;
    onChange(objects.map((o) => (o.id === selected.id ? { ...o, ...patch } : o)));
  }

  function add() {
    const box: BoxObject = {
      id: crypto.randomUUID(),
      name: `Box ${objects.length + 1}`,
      kind: 'obstacle',
      position: { x: 0, y: 0, z: -12 },
      size: { width: 6, height: 6, depth: 6 },
      rotationY: 0,
    };
    onChange([...objects, box]);
    onSelect(box.id);
  }

  function remove() {
    if (!selected) return;
    onChange(objects.filter((o) => o.id !== selected.id));
    onSelect(null);
  }

  return (
    <div style={panel}>
      <strong>Objects</strong>
      <select value={selectedId ?? ''} onChange={(e) => onSelect(e.target.value || null)}>
        <option value="">(none selected)</option>
        {objects.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={add}>Add box</button>
        <button onClick={remove} disabled={!selected}>Delete</button>
      </div>

      {selected && (
        //key resets the inputs when another box is selected
        <div key={selected.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={row}>
            Name
            <input style={{ width: 90 }} defaultValue={selected.name}
              onChange={(e) => update({ name: e.target.value })} />
          </label>
          <label style={row}>
            Kind
            <select value={selected.kind}
              onChange={(e) => update({ kind: e.target.value as BoxObject['kind'] })}>
              <option value="building">building</option>
              <option value="obstacle">obstacle</option>
            </select>
          </label>
          <Field label="X (east)" value={selected.position.x}
            onCommit={(n) => update({ position: { ...selected.position, x: n } })} />
          <Field label="Z (south)" value={selected.position.z}
            onCommit={(n) => update({ position: { ...selected.position, z: n } })} />
          <Field label="Elevation" value={selected.position.y}
            onCommit={(n) => update({ position: { ...selected.position, y: n } })} />
          <Field label="Width" value={selected.size.width} min={0.1}
            onCommit={(n) => update({ size: { ...selected.size, width: n } })} />
          <Field label="Depth" value={selected.size.depth} min={0.1}
            onCommit={(n) => update({ size: { ...selected.size, depth: n } })} />
          <Field label="Height" value={selected.size.height} min={0.1}
            onCommit={(n) => update({ size: { ...selected.size, height: n } })} />
          <Field label="Rotation °" value={selected.rotationY} step={5}
            onCommit={(n) => update({ rotationY: n })} />
        </div>
      )}
    </div>
  );
}