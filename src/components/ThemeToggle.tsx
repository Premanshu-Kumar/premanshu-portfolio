import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { usePlate } from '../lib/plate';

export function ThemeToggle() {
  const [plate, setPlate] = usePlate();
  const next = plate === 'positive' ? 'negative' : 'positive';

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !document.startViewTransition) return setPlate(next);
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => flushSync(() => setPlate(next))).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => {});
  };

  return (
    <button type="button" className="invert" onClick={toggle} aria-label={`Switch to ${next === 'positive' ? 'dark' : 'light'} theme`}>
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="8.500" /><path d="M10 1.500a8.500 8.500 0 0 1 0 17z" /></svg>
    </button>
  );
}
