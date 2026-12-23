import { profile } from '../content/profile';
import { projects } from '../content/projects';

export function metaFor(path: string) {
  const project = projects.find((p) => path.replace(/\/$/, '') === `/work/${p.slug}`);
  if (project) return { title: `${project.name}: ${project.headline} | ${profile.name}`, description: project.summary, path: `/work/${project.slug}` };
  if (path === '/') {
    return {
      title: `${profile.name} | Data science and machine learning`,
      description: 'Data science and machine learning student. Projects in deep learning, predictive analytics, AI agents and medical imaging, with the results and the limits of each.',
      path: '/',
    };
  }
  return { title: `Page not found | ${profile.name}`, description: 'This page does not exist.', path };
}
