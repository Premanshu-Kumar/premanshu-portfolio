import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { usePlate } from '../lib/plate';

type Pair = [actual: number, predicted: number];
const MIN = Math.log(1600), MAX = Math.log(85000);
const TICKS = [2000, 5000, 10000, 20000, 50000];
const PAD = { l: 52, r: 12, t: 12, b: 34 };
const MODELS = [
  { name: 'Random forest', mae: 640 }, { name: 'Decision tree', mae: 768 }, { name: 'Gradient boosting', mae: 825 },
  { name: 'XGBoost', mae: 842 }, { name: 'Linear regression', mae: 1514 },
];
const fmt = (n: number) => n.toLocaleString('en-IN');

export function FareScatter() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [failed, setFailed] = useState(false);
  const [pick, setPick] = useState(-1);
  const [plate] = usePlate();

  useEffect(() => {
    const el = canvas.current!;
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      observer.disconnect();
      fetch('/data/fares.json').then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then(setPairs).catch(() => setFailed(true));
    }, { rootMargin: '400px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const place = useCallback((v: number, vertical: boolean) => {
    const { clientWidth: w, clientHeight: h } = canvas.current!;
    const t = (Math.log(v) - MIN) / (MAX - MIN);
    return vertical ? h - PAD.b - t * (h - PAD.t - PAD.b) : PAD.l + t * (w - PAD.l - PAD.r);
  }, []);

  useEffect(() => {
    const el = canvas.current!;
    const draw = () => {
      const { clientWidth: w, clientHeight: h } = el;
      const dpr = Math.min(devicePixelRatio, 2);
      el.width = w * dpr;
      el.height = h * dpr;
      const g = el.getContext('2d')!;
      const css = getComputedStyle(document.documentElement);
      const token = (n: string) => css.getPropertyValue(n).trim();
      g.scale(dpr, dpr);
      g.font = `12px ${css.getPropertyValue('--font')}`;
      g.lineWidth = 1;
      for (const t of TICKS) {
        const x = place(t, false), y = place(t, true);
        g.strokeStyle = token('--line');
        g.beginPath(); g.moveTo(PAD.l, y); g.lineTo(w - PAD.r, y); g.moveTo(x, PAD.t); g.lineTo(x, h - PAD.b); g.stroke();
        g.fillStyle = token('--ink-2');
        g.textAlign = 'right'; g.fillText(`${t / 1000}k`, PAD.l - 8, y + 4);
        g.textAlign = 'center'; g.fillText(`${t / 1000}k`, x, h - PAD.b + 18);
      }
      g.strokeStyle = token('--ink');
      g.beginPath(); g.moveTo(place(1700, false), place(1700, true)); g.lineTo(place(80000, false), place(80000, true)); g.stroke();
      g.fillStyle = token('--accent');
      g.globalAlpha = 0.4;
      for (const [a, p] of pairs) { g.beginPath(); g.arc(place(a, false), place(p, true), 2.4, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      if (pairs[pick]) {
        const [a, p] = pairs[pick];
        g.fillStyle = token('--star-1');
        g.beginPath(); g.arc(place(a, false), place(p, true), 6, 0, 7); g.fill();
      }
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    return () => observer.disconnect();
  }, [pairs, pick, plate, place]);

  const find = (e: PointerEvent) => {
    const box = canvas.current!.getBoundingClientRect();
    const x = e.clientX - box.left, y = e.clientY - box.top;
    let best = -1, near = 26 * 26;
    pairs.forEach(([a, p], i) => {
      const d = (place(a, false) - x) ** 2 + (place(p, true) - y) ** 2;
      if (d < near) { near = d; best = i; }
    });
    setPick(best);
  };

  const chosen = pairs[pick];
  return (
    <figure className="fig fares">
      <div>
        <canvas ref={canvas} role="img" aria-label="Scatter plot of predicted against actual fares for 2,093 flights. Most points sit close to the diagonal, and the largest misses are among expensive tickets."
          onPointerMove={find} onPointerDown={find} onPointerLeave={() => setPick(-1)} />
        <figcaption>
          {failed ? 'The fare data could not be loaded. Reload the page to try again.'
            : chosen ? `Actual fare ${fmt(chosen[0])}, predicted ${fmt(chosen[1])}. Off by ${fmt(Math.abs(chosen[0] - chosen[1]))}.`
            : 'Predicted fare (up) against actual fare (across) for 2,093 unseen flights. On the line means exactly right.'}
        </figcaption>
      </div>
      <table className="bars">
        <caption>Average error by model, lower is better</caption>
        <tbody>
          {MODELS.map((m) => (
            <tr key={m.name}><th scope="row">{m.name}</th><td><span className="bar" style={{ '--w': m.mae / 1514 }} />{fmt(m.mae)}</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
