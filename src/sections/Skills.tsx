import { useState } from 'react';
import { Link } from 'react-router';
import { projects, skillGroups } from '../content/projects';

export function Skills() {
  const [picked, setPicked] = useState('Python');
  const [preview, setPreview] = useState<string | null>(null);
  const skill = preview ?? picked;
  const used = projects.filter((w) => w.stack.includes(skill)).length;
  return (
    <section className="skills" id="skills" tabIndex={-1} aria-labelledby="skills-title">
      <div className="wrap skills-grid">
        <div>
          <h2 id="skills-title">Skills, with evidence</h2>
          <p className="lede">Pick a tool to see where I’ve used it.</p>
          {skillGroups.map((g) => (
            <div className="skill-group" key={g.name}>
              <h3>{g.name}</h3>
              <ul>
                {g.skills.map((s) => (
                  <li key={s}><button type="button" aria-pressed={picked === s} onClick={() => setPicked(s)} onPointerEnter={(e) => e.pointerType === 'mouse' && setPreview(s)} onPointerLeave={() => setPreview(null)}>{s}</button></li>
                ))}
              </ul>
            </div>
          ))}
          <p className="small">I also work in C++ and Java, and I’ve used Power BI, DAX, Excel, CatBoost, MLflow and Optuna in other projects. I’m building up statistics, data structures and algorithms, and database management.</p>
        </div>
        <div className="skill-proof">
          <p aria-live="polite"><strong>{skill}</strong> in {used} {used === 1 ? 'project' : 'projects'}</p>
          <ul>
            {projects.map((w) => {
              const on = w.stack.includes(skill);
              return <li key={w.name} data-on={on}><Link to={`/work/${w.slug}`}>{w.name}</Link></li>;
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
