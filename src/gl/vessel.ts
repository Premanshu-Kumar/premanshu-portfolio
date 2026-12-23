import {
  AmbientLight, BufferAttribute, BufferGeometry, Color, CubeTexture, DataTexture, DirectionalLight, DoubleSide, Group, LinearFilter,
  LinearMipmapLinearFilter, Mesh,  MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, RGBFormat, Scene,
  UnsignedInt5999Type, Vector3, WebGLRenderer,
} from 'three';
import type { StarSet } from '../lib/stars';

const HEIGHT = 6.4;
const CLASS_GAP = 13; // rows left empty between classes
const RELIEF = 0.17;

export interface VesselOptions {
  canvas: HTMLCanvasElement;
  stars: StarSet;
  reducedMotion: boolean;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Vessel radius for each star: log of its period, smoothed inside its class. */
function radii(set: StarSet): Float32Array {
  const raw = Float32Array.from(set.period, (p) => 0.46 + 0.62 * ((Math.log10(p) + 1) / 2.84));
  return raw.map((_, i) => {
    let sum = 0, weight = 0;
    for (let j = Math.max(0, i - 14); j <= Math.min(set.count - 1, i + 14); j++) {
      if (set.cls[j] !== set.cls[i]) continue;
      const w = 15 - Math.abs(i - j);
      sum += raw[j] * w;
      weight += w;
    }
    return sum / weight;
  });
}

function buildGeometry(set: StarSet, stride: number) {
  const cols = set.samples / stride;
  const rows = set.count;
  const total = rows + CLASS_GAP * 4;
  const step = HEIGHT / total;
  const yOf = new Float32Array(rows).map((_, i) => HEIGHT / 2 - (i + set.cls[i] * CLASS_GAP) * step);
  const R = radii(set);

  // Relief is softened across neighbouring stars so the surface shades cleanly.
  const relief = (row: number, col: number) => {
    let sum = 0, weight = 0;
    for (let d = -4; d <= 4; d++) {
      const r = row + d;
      if (r < 0 || r >= rows || set.cls[r] !== set.cls[row]) continue;
      const w = 5 - Math.abs(d);
      sum += set.flux[r * set.samples + ((col * stride) % set.samples)] * w;
      weight += w;
    }
    return sum / weight / 127;
  };

  const h = new Float32Array(rows * cols);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) h[r * cols + c] = relief(r, c);

  const count = rows * (cols + 1);
  const shape = new Float32Array(count * 3); // angle, y, relief
  const slope = new Float32Array(count * 3); // d relief/d angle, d relief/d y, d radius/d y
  const info = new Float32Array(count * 3); // radius, row, class
  const index = new Uint32Array((rows - 1) * cols * 6);
  let n = 0;

  for (let r = 0; r < rows; r++) {
    const up = r > 0 && set.cls[r - 1] === set.cls[r] ? r - 1 : r;
    const down = r < rows - 1 && set.cls[r + 1] === set.cls[r] ? r + 1 : r;
    const dy = yOf[up] - yOf[down] || 1;
    for (let c = 0; c <= cols; c++) {
      const v = (r * (cols + 1) + c) * 3;
      const k = c % cols;
      shape.set([(c / cols) * Math.PI * 2 - Math.PI, yOf[r], h[r * cols + k]], v);
      slope.set([
        ((h[r * cols + ((k + 1) % cols)] - h[r * cols + ((k + cols - 1) % cols)]) * cols) / (4 * Math.PI),
        (h[up * cols + k] - h[down * cols + k]) / dy,
        (R[up] - R[down]) / dy,
      ], v);
      info.set([R[r], r, set.cls[r]], v);
      if (c < cols && down === r + 1) {
        const a = r * (cols + 1) + c, b = a + cols + 1;
        index.set([a, b, a + 1, b, b + 1, a + 1], n);
        n += 6;
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(shape, 3));
  geometry.setAttribute('normal', new BufferAttribute(slope, 3));
  geometry.setAttribute('aInfo', new BufferAttribute(info, 3));
  geometry.setIndex(new BufferAttribute(index.slice(0, n), 1));
  return { geometry, yOf };
}

/**
 * Studio lighting, worked out ahead of time because doing it on load blocks the page.
 * room.bin holds mip levels 2 to 5 of PMREMGenerator.fromScene(new RoomEnvironment(), 0.04)
 * from three r188, mirrored in x and packed as RGB9E5. Check it when upgrading three.
 */
async function loadRoom(): Promise<CubeTexture | null> {
  try {
    const response = await fetch('/data/room.bin');
    if (!response.ok || !response.body) return null;
    const data = new Uint32Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    let at = 0;
    const level = (size: number, stored = true) => new CubeTexture(Array.from({ length: 6 }, () => {
      const n = size * size;
      const pixels = stored ? data.slice(at, at + n) : new Uint32Array(n);
      if (stored) at += n;
      return new DataTexture(pixels, size, size, RGBFormat, UnsignedInt5999Type);
    }));
    // The vessel's roughness only reads the stored levels; the others have to exist but stay empty.
    const room = level(256, false);
    room.mipmaps = [level(128, false), level(64), level(32), level(16), level(8), level(4, false)] as unknown as typeof room.mipmaps;
    room.format = RGBFormat;
    room.type = UnsignedInt5999Type;
    room.magFilter = LinearFilter;
    room.minFilter = LinearMipmapLinearFilter;
    room.generateMipmaps = false;
    (room as CubeTexture & { isPMREMTexture: boolean }).isPMREMTexture = true;
    room.needsUpdate = true;
    return room;
  } catch {
    return null; // The direct lights still work without it.
  }
}

const pause = () => new Promise((done) => setTimeout(done));

/**
 * The star vessel. One ring per star; `progress` 0 is the turned form and 1 is
 * the same surface unrolled flat, bent in the vertex shader so no geometry is rebuilt.
 */
export class Vessel {
  onHover: (star: number) => void = () => {};

  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(32, 1, 0.1, 60);
  private readonly tilt = new Group();
  private readonly mesh: Mesh<BufferGeometry, MeshStandardMaterial>;
  private readonly yOf: Float32Array;
  private readonly key = new DirectionalLight('#ffffff', 2.6);
  private readonly fill = new DirectionalLight('#ffffff', 0.5);
  private readonly uniforms = {
    uFlat: { value: 0 }, uStar: { value: -99 }, uSwell: { value: 0 }, uClass: { value: -1 }, uClassOn: { value: 0 },
    uLow: { value: new Color() }, uHigh: { value: new Color() }, uMark: { value: new Color() }, uFog: { value: new Color() },
  };
  private readonly observer: IntersectionObserver;
  private readonly resizer: ResizeObserver;
  private readonly abort = new AbortController();
  private readonly reduced: boolean;

  private target = 0;
  private progress = 0;
  private star = -1;
  private cls = -1;
  private spin = 0.5;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private visible = true;
  private frame = 0;
  private last = 0;
  private slow = 0;
  private ratio = Math.min(window.devicePixelRatio, 1.75);
  private size = { w: 1, h: 1 };
  private palette: string[] = [];

  /** Starts up in steps, so the page can respond to input between them. */
  static async create(options: VesselOptions) {
    const room = loadRoom();
    const built = buildGeometry(options.stars, window.innerWidth < 800 ? 2 : 1);
    await pause();
    const vessel = new Vessel(options, built);
    vessel.scene.environment = await room;
    await vessel.renderer.compileAsync(vessel.scene, vessel.camera);
    vessel.started = true;
    vessel.wake();
    return vessel;
  }

  private started = false;

  private constructor({ canvas, reducedMotion }: VesselOptions, { geometry, yOf }: ReturnType<typeof buildGeometry>) {
    this.reduced = reducedMotion;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = NeutralToneMapping;
    this.yOf = yOf;
    this.mesh = new Mesh(geometry, this.createMaterial());
    this.mesh.frustumCulled = false;
    this.tilt.add(this.mesh);
    this.key.position.set(-6, 4.5, 1.2);
    this.fill.position.set(7, 1, 1);
    this.scene.add(this.tilt, this.key, this.fill, new AmbientLight('#ffffff', 0.12));
    this.camera.position.z = 11;

    this.refreshTheme();
    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(canvas);
    this.observer = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.wake();
    });
    this.observer.observe(canvas);
    const { signal } = this.abort;
    document.addEventListener('visibilitychange', () => this.wake(), { signal });
    this.resize();
  }

  private createMaterial() {
    const material = new MeshStandardMaterial({ metalness: 0.3, roughness: 0.36, side: DoubleSide });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec3 aInfo;
          uniform float uFlat, uStar, uSwell;
          varying float vRelief, vRow, vClass;
          varying float vMark;`)
        .replace('#include <beginnormal_vertex>', `
          float bend = max(1.0 - uFlat, 0.0008);
          float radius = mix(aInfo.x, 1.02, uFlat);
          float angle = position.x * bend;
          vec3 outDir = vec3(sin(angle), 0.0, cos(angle));
          vec3 along = vec3(cos(angle), 0.0, -sin(angle));
          vMark = uSwell * exp(-pow((aInfo.y - uStar) / 2.2, 2.0));
          float amp = ${RELIEF.toFixed(3)} * (1.0 + 1.1 * uFlat + 1.3 * vMark);
          vec3 objectNormal = normalize(outDir - along * (normal.x * amp / radius)
            - vec3(0.0, normal.y * amp * 0.35 + normal.z * (1.0 - uFlat), 0.0));`)
        .replace('#include <begin_vertex>', `
          float arc = radius / bend;
          vec3 transformed = vec3(sin(angle) * arc, position.y, (cos(angle) - 1.0) * arc + radius * bend);
          transformed += outDir * (position.z * amp + 0.05 * vMark);
          vRelief = position.z; vRow = aInfo.y; vClass = aInfo.z;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform float uClass, uClassOn;
          uniform vec3 uLow, uHigh, uMark, uFog;
          varying float vRelief, vRow, vClass;
          varying float vMark;`)
        .replace('#include <color_fragment>', `
          float rise = smoothstep(-0.3, 0.72, vRelief);
          diffuseColor.rgb = mix(uLow, uHigh, rise);
          float mine = 1.0 - step(0.5, abs(vClass - uClass));
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(uMark * 0.62, uMark, rise), uClassOn * mine);
          diffuseColor.rgb = mix(diffuseColor.rgb, uFog, uClassOn * (1.0 - mine) * 0.72);
          diffuseColor.rgb = mix(diffuseColor.rgb, uMark, vMark);`);
    };
    return material;
  }

  /** Reads colours from the CSS tokens so the object always matches the page. */
  refreshTheme() {
    const css = getComputedStyle(document.documentElement);
    const token = (name: string) => css.getPropertyValue(name).trim();
    this.palette = [0, 1, 2, 3, 4].map((i) => token(`--star-${i}`));
    this.uniforms.uLow.value.set(token('--vessel-low'));
    this.uniforms.uHigh.value.set(token('--vessel-high'));
    this.uniforms.uFog.value.set(token('--vessel-fog'));
    this.scene.environmentIntensity = Number(token('--vessel-env')) || 0.6;
    this.paintMark();
    this.wake();
  }

  private paintMark() {
    if (this.cls >= 0) this.uniforms.uMark.value.set(this.palette[this.cls]);
  }

  setProgress(value: number) {
    this.target = value;
    if (this.reduced) this.progress = value < 0.45 ? 0 : 1;
    this.wake();
  }

  select(star: number, cls: number, classFilter: boolean) {
    this.star = star;
    if (cls >= 0) {
      this.cls = cls;
      this.uniforms.uClass.value = cls;
      this.paintMark();
    }
    if (star >= 0) this.uniforms.uStar.value = star;
    this.filter = classFilter ? 1 : 0;
    this.wake();
  }
  private filter = 0;

  /** Pointer in CSS pixels relative to the canvas; pass null when it leaves. */
  point(x: number | null, y = 0) {
    if (x === null) {
      this.pointer.tx = this.pointer.ty = 0;
      this.onHover(-1);
      return this.wake();
    }
    this.pointer.tx = (x / this.size.w) * 2 - 1;
    this.pointer.ty = (y / this.size.h) * 2 - 1;
    this.onHover(this.pick(x, y));
    this.wake();
  }

  /** The vessel is a column, so the ring under the pointer is found along its projected axis. */
  private pick(x: number, y: number): number {
    const v = new Vector3();
    const project = (row: number) => {
      v.set(0, this.yOf[row], 0).applyMatrix4(this.mesh.matrixWorld).project(this.camera);
      return [((v.x + 1) / 2) * this.size.w, ((1 - v.y) / 2) * this.size.h] as const;
    };
    const last = this.yOf.length - 1;
    const [ax, ay] = project(0), [bx, by] = project(last);
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
    const along = (px: number, py: number) => ((px - ax) * dx + (py - ay) * dy) / len2;
    const goal = along(x, y);
    if (goal < 0 || goal > 1) return -1;
    const off = Math.abs((x - ax) * dy - (y - ay) * dx) / len2;
    if (off > mix(0.24, 0.55, this.progress)) return -1;
    let lo = 0, hi = last;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (along(...project(mid)) < goal) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.renderer.domElement;
    if (!w || !h) return;
    this.size = { w, h };
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.wake();
  }

  private wake() {
    if (this.started && !this.frame && this.visible && !document.hidden) {
      this.last = 0;
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  private readonly tick = (now: number) => {
    this.frame = 0;
    const raw = this.last ? (now - this.last) / 1000 : 1 / 60;
    const dt = Math.min(raw, 0.05);
    this.last = now;
    const ease = (rate: number) => (this.reduced ? 1 : 1 - Math.exp(-rate * dt));

    if (!this.reduced) this.progress += (this.target - this.progress) * ease(7);
    this.pointer.x += (this.pointer.tx - this.pointer.x) * ease(4);
    this.pointer.y += (this.pointer.ty - this.pointer.y) * ease(4);
    const u = this.uniforms;
    u.uSwell.value += ((this.star >= 0 ? 1 : 0) - u.uSwell.value) * ease(12);
    u.uClassOn.value += (this.filter - u.uClassOn.value) * ease(8);

    const flat = smoothstep(0.12, 0.88, this.progress);
    const wide = this.camera.aspect > 1.05;
    u.uFlat.value = flat;
    if (!this.reduced && this.star < 0) this.spin += dt * 0.16 * (1 - flat);
    // Bring the seam to the back before the form opens.
    const settle = Math.round(this.spin / (Math.PI * 2)) * Math.PI * 2;
    this.mesh.rotation.y = mix(this.spin, settle, smoothstep(0, 0.35, this.progress));

    // Tall screens lay the vessel on its side, so it runs off both edges.
    const tall = Math.min(1.45, Math.max(1, this.camera.aspect / 0.46));
    const look = this.reduced ? 0 : 1;
    this.tilt.rotation.set(
      mix(0.16, -0.92, flat) + this.pointer.y * 0.05 * look,
      mix(0, 0.1, flat) + this.pointer.x * 0.08 * look,
      mix(wide ? -0.3 : 1.32, 0.62, flat),
    );
    this.tilt.position.set(wide ? mix(2.05, 2.3, flat) : 0, wide ? mix(0, 0.5, flat) : mix(-0.62 * tall, 1.7, flat), 0);
    this.tilt.scale.setScalar(wide ? mix(1.06, 0.68, flat) : mix(0.62, 0.4, flat) * tall);
    this.renderer.render(this.scene, this.camera);

    // Drop resolution once if this device can't hold about 40 fps.
    this.slow = raw > 0.026 && raw < 0.2 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow > 45 && this.ratio > 1) {
      this.ratio = 1;
      this.slow = 0;
      this.resize();
    }
    if (!this.reduced && this.visible && !document.hidden) this.frame = requestAnimationFrame(this.tick);
  };

  dispose() {
    cancelAnimationFrame(this.frame);
    this.visible = false;
    this.abort.abort();
    this.observer.disconnect();
    this.resizer.disconnect();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
