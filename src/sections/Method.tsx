import { method } from '../content/profile';

export function Method() {
  return (
    <section className="method" id="method" tabIndex={-1} aria-labelledby="method-title">
      <div className="wrap method-grid">
        <div className="method-head">
          <h2 id="method-title">From raw data to something people can use</h2>
          <p>Seven steps, each with an example from my own projects.</p>
        </div>
        <ol>
          {method.map((m) => (
            <li key={m.step}><h3>{m.step}</h3><div><p>{m.text}</p><p className="proof">{m.proof}</p></div></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
