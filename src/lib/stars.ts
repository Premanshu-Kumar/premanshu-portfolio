export type StarClass = 0 | 1 | 2 | 3 | 4;

export interface StarSet {
  count: number;
  samples: number;
  flux: Int8Array;
  cls: Uint8Array;
  tic: number[];
  period: Float32Array;
}

/** Row order in stars.bin. Colours come from the --star-n tokens. */
export const CLASSES = [
  { name: 'Eclipsing binary', plural: 'Eclipsing binaries', note: 'Two stars crossing in front of each other. Each crossing cuts a notch in the light.', f1: 0.909 },
  { name: 'RR Lyrae', plural: 'RR Lyrae', note: 'Old stars that pulse in under a day: a sharp rise, then a slow fade.', f1: 0.939 },
  { name: 'Cepheid', plural: 'Cepheids', note: 'Large pulsing stars, used to measure distances in space.', f1: 0.811 },
  { name: 'Solar-like', plural: 'Solar-like', note: 'Faint, irregular flicker. The hardest class for the model.', f1: 0.524 },
  { name: 'Stable', plural: 'Stable', note: 'No real variation. What is left is mostly instrument noise.', f1: 0.655 },
] as const;

let pending: Promise<StarSet> | undefined;

export function loadStars(): Promise<StarSet> {
  pending ??= (async () => {
    const [meta, bin] = await Promise.all([fetch('/data/stars.json'), fetch('/data/stars.bin')]);
    if (!meta.ok || !bin.ok) throw new Error('Star data could not be loaded');
    const json = (await meta.json()) as { samples: number; stars: [number, number, number][] };
    return {
      count: json.stars.length,
      samples: json.samples,
      flux: new Int8Array(await bin.arrayBuffer()),
      cls: Uint8Array.from(json.stars, (s) => s[0]),
      tic: json.stars.map((s) => s[1]),
      period: Float32Array.from(json.stars, (s) => s[2]),
    };
  })();
  pending.catch(() => (pending = undefined));
  return pending;
}

/** SVG path for one star's folded light curve. */
export function curvePath(set: StarSet, star: number, width: number, height: number): string {
  let d = '';
  for (let i = 0; i < set.samples; i++) {
    const v = set.flux[star * set.samples + i] / 127;
    d += `${i ? 'L' : 'M'}${((i / (set.samples - 1)) * width).toFixed(1)} ${(height / 2 - v * height * 0.46).toFixed(1)}`;
  }
  return d;
}

export function formatPeriod(days: number): string {
  return days < 1 ? `${(days * 24).toFixed(1)} hours` : `${days.toFixed(1)} days`;
}
