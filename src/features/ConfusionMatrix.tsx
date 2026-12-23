import { CLASSES } from '../lib/stars';

// models/published_metrics.json in the ASTRA repository, reordered to match CLASSES.
const M = [
  [20, 1, 0, 2, 0],
  [1, 31, 0, 0, 0],
  [0, 0, 30, 1, 4],
  [0, 1, 5, 11, 5],
  [0, 1, 4, 6, 19],
];

export function ConfusionMatrix() {
  return (
    <figure className="fig matrix">
      <div className="scroll-x" tabIndex={0} role="region" aria-label="Confusion matrix">
        <table>
          <caption>What the model said, for each of the 142 test stars</caption>
          <thead><tr><th scope="col">Really was</th>{CLASSES.map((c) => <th key={c.name} scope="col">{c.name}</th>)}</tr></thead>
          <tbody>
            {M.map((row, r) => {
              const sum = row.reduce((a, b) => a + b);
              // Tints skip the middle range, where neither text colour would be readable.
              return (
                <tr key={CLASSES[r].name}>
                  <th scope="row">{CLASSES[r].name}</th>
                  {row.map((n, c) => <td key={c} data-strong={r === c || undefined} style={{ '--a': r === c ? 0.9 + 0.1 * (n / sum) : 0.7 * (n / sum), '--c': `var(--star-${r})` }}>{n || ''}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <figcaption>The main confusion is between Cepheid, solar-like and stable stars, which all have slow or faint changes.</figcaption>
    </figure>
  );
}
