import { Link } from 'react-router';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { ProjectFigure } from '../features/figures';

export function Work() {
  return (
    <section className="work" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="wrap section-head">
        <h2 id="work-title">Work you can try</h2>
        <p>These run on real results or real code from each project. Where a model falls short, I say so.</p>
      </div>
      {projects.filter((p) => p.slug !== 'astra').map((p) => (
        <article className={`project wrap project-${p.figure}`} key={p.slug} aria-labelledby={`${p.slug}-title`}>
          <header>
            <h3 id={`${p.slug}-title`}>{p.headline}</h3>
            <p><strong>{p.name}.</strong> {p.summary}</p>
            <Link className="text-link" to={`/work/${p.slug}`}>Read the {p.name} case study</Link>
          </header>
          <ProjectFigure figure={p.figure} />
        </article>
      ))}
      <div className="wrap others">
        <h3>All the code</h3>
        <ul>
          {projects.map((p) => (
            <li key={p.slug}><a href={p.links[0].href}><strong>{p.name}</strong><span>{p.headline}</span><span className="where">View on GitHub</span></a></li>
          ))}
        </ul>
        <a className="button quiet" href={profile.links[0].href}>See my GitHub profile</a>
      </div>
    </section>
  );
}
