import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { profile } from '../content/profile';
import { ThemeToggle } from './ThemeToggle';

const SECTIONS = [
  { id: 'work', label: 'Work' },
  { id: 'method', label: 'Method' },
  { id: 'skills', label: 'Skills' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (!enabled) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => setActive((now) => (e.isIntersecting ? e.target.id : now === e.target.id ? '' : now))),
      { rootMargin: '-45% 0px -54% 0px' },
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [enabled]);
  return enabled ? active : '';
}

export function Nav() {
  const { pathname } = useLocation();
  const active = useActiveSection(pathname === '/');
  return (
    // Over the opening 3D scene the bar fades out instead of cutting the object with a hard edge.
    <header className={pathname === '/' && !active ? 'nav nav-soft' : 'nav'}>
      <Link to="/" className="nav-name" onClick={() => pathname === '/' && window.scrollTo({ top: 0 })}>
        <svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><path d="M1 3h8c2.500 0 2.500 11 5 11s2.500-11 5-11h8" /></svg>
        <span>{profile.name}</span>
      </Link>
      <nav aria-label="Main">
        <ul>
          {SECTIONS.map((s) => (
            <li key={s.id}><Link to={`/#${s.id}`} aria-current={active === s.id ? 'location' : undefined}>{s.label}</Link></li>
          ))}
        </ul>
      </nav>
      <ThemeToggle />
    </header>
  );
}
