import { useState } from 'react';

const GROUPS = [
  { id: 'tp', count: 114, label: 'Cancer, caught', text: '114 cancerous slices the model flagged correctly.' },
  { id: 'fn', count: 41, label: 'Cancer, missed', text: '41 cancerous slices the model called normal. This is the error that matters most.' },
  { id: 'fp', count: 30, label: 'False alarm', text: '30 normal slices the model flagged as cancerous.' },
  { id: 'tn', count: 125, label: 'Normal, cleared', text: '125 normal slices the model cleared correctly.' },
];

export function SliceGrid() {
  const [active, setActive] = useState('fn');
  const group = GROUPS.find((g) => g.id === active)!;
  return (
    <figure className="fig slices">
      <div className="slice-grid" aria-hidden="true">
        {GROUPS.flatMap((g) => Array.from({ length: g.count }, (_, i) => (
          <i key={g.id + i} className={g.id} data-on={g.id === active} onPointerEnter={() => setActive(g.id)} />
        )))}
      </div>
      <div className="slice-key" role="group" aria-label="Test results">
        {GROUPS.map((g) => (
          <button key={g.id} type="button" className={g.id} aria-pressed={g.id === active} onClick={() => setActive(g.id)}>
            <b>{g.count}</b>{g.label}
          </button>
        ))}
      </div>
      <figcaption aria-live="polite">{group.text}</figcaption>
    </figure>
  );
}
