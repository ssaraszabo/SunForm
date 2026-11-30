import type { SimulationSettings } from '../types/scene';

interface Props {
  settings: SimulationSettings;
  onChange: (next: SimulationSettings) => void;
}

const box: React.CSSProperties = {
  position: 'absolute', top: 16, right: 16, zIndex: 10, width: 230,
  background: 'rgba(255,255,255,0.92)', padding: 12, borderRadius: 8,
  fontFamily: 'system-ui, sans-serif', fontSize: 13, color: '#222',
  display: 'flex', flexDirection: 'column', gap: 8,
};
const row: React.CSSProperties = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8,
};
const input: React.CSSProperties = { width: 110 };

function NumberField(props: {
  label: string; value: number; min: number; max: number; step: number;
  onCommit: (n: number) => void;
}) {
  return (
    <label style={row}>
      {props.label}
      <input
        style={input}
        type="number"
        defaultValue={props.value}
        min={props.min}
        max={props.max}
        step={props.step}
        onChange={(e) => {
          const n = parseFloat(e.target.value);
          if (Number.isFinite(n) && n >= props.min && n <= props.max) props.onCommit(n);
        }}
      />
    </label>
  );
}

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function SettingsPanel({ settings, onChange }: Props) {
  const { location, timeRange } = settings;

  return (
    <div style={box}>
      <strong>Simulation settings</strong>

      <label style={row}>
        Date
        <input
          style={input}
          type="date"
          defaultValue={settings.date}
          onChange={(e) => e.target.value && onChange({ ...settings, date: e.target.value })}
        />
      </label>

      <label style={row}>
        Start
        <input
          style={input}
          type="time"
          defaultValue={timeRange.start}
          onChange={(e) => {
            const v = e.target.value;
            if (v && toMinutes(v) < toMinutes(timeRange.end)) {
              onChange({ ...settings, timeRange: { ...timeRange, start: v } });
            }
          }}
        />
      </label>

      <label style={row}>
        End
        <input
          style={input}
          type="time"
          defaultValue={timeRange.end}
          onChange={(e) => {
            const v = e.target.value;
            if (v && toMinutes(v) > toMinutes(timeRange.start)) {
              onChange({ ...settings, timeRange: { ...timeRange, end: v } });
            }
          }}
        />
      </label>

      <label style={row}>
        Step
        <select
          style={input}
          defaultValue={timeRange.stepMinutes}
          onChange={(e) =>
            onChange({ ...settings, timeRange: { ...timeRange, stepMinutes: Number(e.target.value) } })
          }
        >
          {[10, 15, 30, 60].map((s) => (
            <option key={s} value={s}>{s} min</option>
          ))}
        </select>
      </label>

      <NumberField
        label="Latitude" value={location.latitude} min={-90} max={90} step={0.01}
        onCommit={(n) => onChange({ ...settings, location: { ...location, latitude: n } })}
      />
      <NumberField
        label="Longitude" value={location.longitude} min={-180} max={180} step={0.01}
        onCommit={(n) => onChange({ ...settings, location: { ...location, longitude: n } })}
      />
      <NumberField
        label="North angle (°)" value={settings.northAngleDeg} min={-360} max={360} step={1}
        onCommit={(n) => onChange({ ...settings, northAngleDeg: n })}
      />
    </div>
  );
}