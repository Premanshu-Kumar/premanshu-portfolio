import { useMemo, useState } from 'react';
import { locate, splitText } from '../lib/chunker';

const TEXT = `Some stars change brightness in regular patterns, and the pattern says what kind of star it is. NASA’s TESS telescope records far more of these light curves than people can sort by eye.

Airfares depend on many things at once: airline, route, stops, season and time of day. That makes it hard for a traveller to tell whether a price is reasonable. The errors are largest on the rare, expensive tickets, where there are few examples to learn from.

Language models can write analysis code, but they also write code that fails or answers the wrong question. When code fails, the error goes back to the model with a limited number of retries.`;

export function Chunker() {
  const [size, setSize] = useState(240);
  const [overlap, setOverlap] = useState(80);
  const [picked, setPicked] = useState(2);
  const chunks = useMemo(() => locate(TEXT, splitText(TEXT, size, overlap)), [size, overlap]);
  const at = Math.min(picked, chunks.length - 1);
  const current = chunks[at];
  const shared = at ? Math.max(0, chunks[at - 1].end - current.start) : 0;

  // Cut the text wherever a passage starts or ends, so overlaps can be marked.
  const edges = [...new Set([0, TEXT.length, ...chunks.flatMap((c) => [c.start, c.end])])].sort((a, b) => a - b);

  return (
    <figure className="fig chunks">
      <div className="chunk-controls">
        <label>
          <span className="field-label"><span>Longest passage</span><span>{size} characters</span></span>
          <input type="range" min={120} max={600} step={20} value={size} aria-valuetext={`${size} characters`} onChange={(e) => { const next = Number(e.target.value); setSize(next); setOverlap(Math.min(overlap, next / 2)); }} />
        </label>
        <label>
          <span className="field-label"><span>Overlap, at most</span><span>{overlap} characters</span></span>
          <input type="range" min={0} max={size / 2} step={10} value={overlap} aria-valuetext={`${overlap} characters`} onChange={(e) => setOverlap(Number(e.target.value))} />
        </label>
      </div>
      <p className="chunk-text">
        {edges.slice(0, -1).map((start, i) => {
          const inside = chunks.filter((c) => c.start <= start && c.end > start);
          return <span key={start} data-on={inside.includes(current) || undefined} data-shared={inside.length > 1 || undefined}>{TEXT.slice(start, edges[i + 1])}</span>;
        })}
      </p>
      <div className="choices" role="group" aria-label="Passages">
        {chunks.map((c, i) => (
          <label key={c.start}><input type="radio" name="passage" checked={i === at} onChange={() => setPicked(i)} />Passage {i + 1}</label>
        ))}
      </div>
      <figcaption aria-live="polite">
        Passage {at + 1} of {chunks.length} has {current.end - current.start} characters{shared ? `, ${shared} of them repeated from the one before` : at ? ' and shares none with the one before' : ''}. Cognexa’s own settings are 1,000 and 200; they are smaller here to suit a short text.
      </figcaption>
    </figure>
  );
}
