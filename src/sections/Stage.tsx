import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { profile } from '../content/profile';
import type { Vessel } from '../gl/vessel';
import { usePlate } from '../lib/plate';
import { CLASSES, curvePath, formatPeriod, loadStars, type StarSet } from '../lib/stars';

/** Hero and ASTRA share one sticky 3D stage; scrolling unrolls the vessel between them. */
export function Stage() {
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const vessel = useRef<Vessel | null>(null);
  const [stars, setStars] = useState<StarSet | null>(null);
  const [ready, setReady] = useState(false);
  const [star, setStar] = useState(-1);
  const [filter, setFilter] = useState(-1);
  const [plate] = usePlate();

  useEffect(() => {
    let gone = false;
    const start = async () => {
      try {
        const [set, { Vessel }] = await Promise.all([loadStars(), import('../gl/vessel')]);
        if (gone || !canvas.current) return;
        const v = await Vessel.create({ canvas: canvas.current, stars: set, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches });
        if (gone) return v.dispose();
        v.onHover = setStar;
        vessel.current = v;
        setStars(set);
        setReady(true);
        onScroll();
      } catch (error) {
        // The poster image stays in place when WebGL or the data is unavailable.
        console.warn('3D view unavailable', error);
      }
    };
    const onScroll = () => {
      const el = stage.current;
      if (!el) return;
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (el.offsetHeight - innerHeight)));
      el.dataset.part = p < 0.18 ? 'hero' : p > 0.62 ? 'astra' : 'between';
      vessel.current?.setProgress(Math.min(1, Math.max(0, (p - 0.08) / 0.62)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // Let the text paint first; the 3D code is a separate download.
    const id = setTimeout(start, 60);
    return () => {
      gone = true;
      clearTimeout(id);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      vessel.current?.dispose();
      vessel.current = null;
    };
  }, []);

  useEffect(() => vessel.current?.refreshTheme(), [plate]);
  // With a type highlighted, only stars of that type can be picked out.
  const shown = star >= 0 && stars && (filter < 0 || stars.cls[star] === filter) ? star : -1;
  useEffect(() => {
    const cls = filter >= 0 ? filter : shown >= 0 && stars ? stars.cls[shown] : -1;
    vessel.current?.select(shown, cls, filter >= 0);
  }, [shown, filter, stars]);

  const move = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const box = canvas.current!.getBoundingClientRect();
    vessel.current?.point(e.clientX - box.left, e.clientY - box.top);
  };

  return (
    <section className="stage" ref={stage} data-part="hero" data-ready={ready} aria-label="Introduction">
      <div className="stage-pin" onPointerMove={move} onPointerLeave={() => vessel.current?.point(null)}>
        <div className="stage-poster" aria-hidden="true" />
        <canvas ref={canvas} aria-hidden="true" />

        <div className="hero">
          <h1>{profile.name}</h1>
          <p className="hero-line">I build machine learning models from raw data, then test whether they deserve to be believed.</p>
          <p className="hero-sub">Computer science student at Lovely Professional University, open to remote work and relocation.</p>
          <div className="actions">
            <Link className="button" to="/#work">See my work</Link>
            <a className="button quiet" href={`mailto:${profile.email}`}>Email me</a>
          </div>
        </div>

        <div className="astra-panel">
          <h2>ASTRA sorts stars by how their light changes</h2>
          <p>This is the same data, unrolled. Each row is one star, and each ridge is the moment it brightens. The model sorted 78.2% of unseen stars correctly.</p>
          <div className="class-list" role="group" aria-label="Highlight a type of star">
            {CLASSES.map((c, i) => (
              <button key={c.name} type="button" aria-pressed={filter === i} style={{ '--c': `var(--star-${i})` }}
                onClick={() => setFilter(filter === i ? -1 : i)}>{c.name}</button>
            ))}
          </div>
          <p className="class-note" aria-live="polite">{filter >= 0 ? `${CLASSES[filter].note} Model F1: ${CLASSES[filter].f1.toFixed(2)}.` : 'Choose a type to find it in the surface.'}</p>
          <Link className="button" to="/work/astra">Read the case study</Link>
        </div>

        <div className="readout" data-live={shown >= 0}>
          {shown >= 0 && stars ? (
            <>
              <svg viewBox="0 0 220 64" aria-hidden="true" style={{ color: `var(--star-${stars.cls[shown]})` }}><path d={curvePath(stars, shown, 220, 64)} /></svg>
              <p><strong>{CLASSES[stars.cls[shown]].name}</strong> TIC {stars.tic[shown]}, repeats every {formatPeriod(stars.period[shown])}</p>
            </>
          ) : (
            <p>Every ring is a real star, 944 in all. Its width shows how long the star’s cycle is; its relief is the star’s brightness over one cycle.</p>
          )}
          <label className="browse">
            <span>Browse the stars</span>
            <input type="range" min={0} max={943} value={Math.max(0, star)} disabled={!ready}
              aria-valuetext={shown >= 0 && stars ? `${CLASSES[stars.cls[shown]].name}, TIC ${stars.tic[shown]}` : 'No star selected'}
              onChange={(e) => setStar(Number(e.target.value))} onBlur={() => setStar(-1)} />
          </label>
        </div>
      </div>
    </section>
  );
}
