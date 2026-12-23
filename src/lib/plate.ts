import { useSyncExternalStore } from 'react';

/** The site is a photographic plate: `negative` is ink on silver, `positive` is the inverted print. */
export type Plate = 'negative' | 'positive';
const listeners = new Set<() => void>();
const read = (): Plate => (document.documentElement.dataset.plate === 'positive' ? 'positive' : 'negative');

export function setPlate(plate: Plate) {
  document.documentElement.dataset.plate = plate;
  const colour = getComputedStyle(document.documentElement).getPropertyValue('--plate').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colour);
  try { localStorage.setItem('plate', plate); } catch { /* storage can be blocked */ }
  listeners.forEach((fn) => fn());
}

export function usePlate() {
  const plate = useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, read, () => 'negative' as Plate);
  return [plate, setPlate] as const;
}
