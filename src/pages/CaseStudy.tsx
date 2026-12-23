import { Link, useParams } from 'react-router';
import { projects } from '../content/projects';
import { ProjectFigure } from '../features/figures';
import { NotFound } from './NotFound';

export function CaseStudy() {
  const { slug } = useParams();
  const at = projects.findIndex((p) => p.slug === slug);
  if (at < 0) return <NotFound />;
  const project = projects[at];
  const next = projects[(at + 1) % projects.length];
  return (
    <article className="case" key={project.slug}>
      <header className="wrap case-head">
        <Link className="text-link" to="/#work">All work</Link>
        <h1>{project.headline}</h1>
        <p className="lede"><strong>{project.name}.</strong> {project.summary}</p>
        <div className="actions">
          {project.links.map((l, i) => <a key={l.href} className={i ? 'button quiet' : 'button'} href={l.href}>{l.label}</a>)}
        </div>
      </header>
      <dl className="wrap case-facts">
        {project.facts.map((f) => <div key={f.label}><dd>{f.value}</dd><dt>{f.label}</dt></div>)}
        <div className="case-stack"><dt>{project.kind}</dt><dd>{project.stack.join(', ')}</dd></div>
      </dl>
      <div className="wrap"><ProjectFigure figure={project.figure} /></div>
      <div className="wrap case-body">
        {project.study.map((s) => (
          <section key={s.title}><h2>{s.title}</h2><div className="prose">{s.body.map((p) => <p key={p}>{p}</p>)}</div></section>
        ))}
      </div>
      <Link className="case-next" to={`/work/${next.slug}`}><span className="wrap"><span>Next: {next.name}</span><strong>{next.headline}</strong></span></Link>
    </article>
  );
}
