"use client";

import { useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────
//  A koi pond drawn in text characters, for the back of the hero.
//
//  Every cell of a character grid is given a glyph and a colour
//  each frame: rippling water first, then the koi, then lily pads,
//  lotus and willow on top. Nothing is filled behind the glyphs,
//  and the grid thins out toward its edges, so the pond dissolves
//  into the page.
//
//  The light follows the visitor's own clock: bright teal by day,
//  warm at sunrise and sunset, deep blue with a moon and fireflies
//  at night. Add ?pond=22 (an hour, 0–24) to the URL to preview a
//  time of day.
// ─────────────────────────────────────────────────────────────

type RGB = [number, number, number];

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

// glyphs, by index
const G = [".", ":", "~", "o", "0", "@", "*", "|", "/", "-", "\\", "+"];
const WATER = [3, 3, 3, 3, 4, 4, 4];
/** the stroke that best follows a direction on screen (y points down) */
function stroke(dx: number, dy: number) {
  let a = Math.atan2(dy, dx);
  if (a < 0) a += Math.PI;
  if (a < Math.PI / 8 || a >= (Math.PI * 7) / 8) return 9;
  if (a < (Math.PI * 3) / 8) return 10;
  if (a < (Math.PI * 5) / 8) return 7;
  return 8;
}

// ── what lives in the pond ──
// positions are fractions of the hero's width and height; sizes are
// fractions of its shorter side

type Koi = {
  coat: "kohaku" | "yamabuki" | "shiro";
  len: number;
  wid: number;
  /** centre and reach of its lap of the pond */
  cx: number; cy: number; rx: number; ry: number;
  /** seconds per lap, and where in the lap it starts */
  lap: number; at: number;
  /** tail beats per second */
  beat: number;
  /** 0 at the surface, 1 deep: deeper fish are dimmer */
  depth: number;
  seed: number;
};

const KOI: Koi[] = [
  { coat: "kohaku", len: 0.36, wid: 0.036, cx: 0.6, cy: 0.52, rx: 0.3, ry: 0.3, lap: 46, at: 0.1, beat: 0.62, depth: 0, seed: 3 },
  { coat: "yamabuki", len: 0.31, wid: 0.031, cx: 0.5, cy: 0.5, rx: 0.4, ry: 0.26, lap: -58, at: 0.55, beat: 0.7, depth: 0.25, seed: 11 },
  { coat: "shiro", len: 0.27, wid: 0.027, cx: 0.68, cy: 0.6, rx: 0.24, ry: 0.3, lap: 64, at: 0.8, beat: 0.55, depth: 0.7, seed: 23 },
];

const PADS = [
  { x: 0.86, y: 0.2, r: 0.085, turn: 0.6 },
  { x: 0.93, y: 0.34, r: 0.07, turn: 2.4 },
  { x: 0.8, y: 0.36, r: 0.06, turn: 4.4 },
  { x: 0.9, y: 0.5, r: 0.05, turn: 1.3 },
  { x: 0.97, y: 0.74, r: 0.075, turn: 3.3 },
  { x: 0.87, y: 0.86, r: 0.05, turn: 5.2 },
  { x: 0.05, y: 0.88, r: 0.07, turn: 0.2 },
  { x: 0.15, y: 0.96, r: 0.045, turn: 2.9 },
];
const LOTUS = [
  { x: 0.89, y: 0.16, r: 0.05, petals: 8 },
  { x: 0.79, y: 0.33, r: 0.03, petals: 6 },
];

/** where a koi is on its lap at time t: a lazy figure with a wobble */
function lapPoint(k: Koi, t: number): [number, number] {
  const a = TAU * (t / k.lap + k.at);
  return [
    k.cx + k.rx * (Math.sin(a) * 0.82 + Math.sin(a * 2 + k.seed) * 0.18),
    k.cy + k.ry * (Math.cos(a) * 0.72 + Math.sin(a * 3 + k.seed * 2) * 0.28),
  ];
}

const SPINE = 34;
/** how much of the length is body; the rest is tail */
const BODY = 0.56;

/** half-width of a koi at u along its length (0 nose, 1 tail tips), in widths */
function halfWidth(u: number) {
  if (u < BODY) {
    const s = u / BODY;
    if (s < 0.3) return Math.sqrt(1 - (1 - s / 0.3) ** 2);
    return 0.15 + 0.85 * Math.cos(((s - 0.3) / 0.7) * (Math.PI / 2)) ** 1.25;
  }
  // the tail opens slowly into two long trailing lobes
  const s = (u - BODY) / (1 - BODY);
  return 0.15 + 1.55 * s ** 0.85 * (1 - 0.3 * s ** 4);
}

type Light = {
  night: number;
  warm: number;
  deep: RGB; bright: RGB; glint: RGB;
};

/** the light for an hour of the day, 0–24 */
function lightAt(hour: number): Light {
  // height of the sun, roughly: up at 6, highest at 13, down at 20
  const sun = Math.cos(((hour - 13) / 24) * TAU);
  const night = 1 - smooth(-0.32, 0.22, sun);
  const warm = Math.exp(-(((sun + 0.05) / 0.2) ** 2));
  const deep = mix(mix([14, 96, 104], [10, 30, 78], night), [50, 34, 40], warm * 0.5);
  const bright = mix(mix([96, 220, 204], [70, 124, 196], night), [236, 150, 96], warm * 0.6);
  const glint = mix(mix([240, 255, 250], [190, 210, 255], night), [255, 214, 160], warm * 0.7);
  return { night, warm, deep, bright, glint };
}

function currentHour() {
  const forced = Number(new URLSearchParams(window.location.search).get("pond") ?? NaN);
  if (Number.isFinite(forced)) return ((forced % 24) + 24) % 24;
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
}

export default function AsciiPond() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, unit = 0, cell = 11, cols = 0, rows = 0;
    // per cell: glyph, colour, opacity
    let glyph = new Uint8Array(0);
    let col = new Float32Array(0);
    let alpha = new Float32Array(0);
    // per cell, fixed until the next resize: how visible the pond is here,
    // and which pad or flower covers it
    let fade = new Float32Array(0);
    let pad = new Int8Array(0);
    let flower = new Int8Array(0);
    let strands: { x: number; len: number; ph: number }[] = [];
    let light = lightAt(currentHour());

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      unit = Math.min(w, h);
      cell = w < 640 ? 9 : 11;
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${cell + 1}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const n = cols * rows;
      glyph = new Uint8Array(n);
      col = new Float32Array(n * 3);
      alpha = new Float32Array(n);
      fade = new Float32Array(n);
      pad = new Int8Array(n).fill(-1);
      flower = new Int8Array(n).fill(-1);
      const narrow = w < 768;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = (i + 0.5) / cols, y = (j + 0.5) / rows;
          // soft on every side, and quieter where the words sit
          const edge =
            smooth(0, 0.14, x) * smooth(0, 0.1, 1 - x) * smooth(0.02, 0.2, y) * smooth(0, 0.24, 1 - y);
          const words = narrow ? 0.5 : 0.28 + 0.72 * smooth(0.28, 0.7, x);
          // a ragged shoreline rather than a straight fade
          const rag = 0.85 + 0.3 * noise(x * 7, y * 7);
          const c = j * cols + i;
          fade[c] = clamp(edge * rag * 1.15) * words;
          const px = (i + 0.5) * cell, py = (j + 0.5) * cell;
          PADS.forEach((p, k) => {
            if (Math.hypot(px - p.x * w, py - p.y * h) < p.r * unit) pad[c] = k;
          });
          LOTUS.forEach((f, k) => {
            if (Math.hypot(px - f.x * w, py - f.y * h) < f.r * unit) flower[c] = k;
          });
        }
      }
      // willow, hanging in from above on the right
      strands = [];
      for (let i = Math.floor(cols * 0.42); i < cols; i++) {
        const r = hash(i, 7);
        if (r < 0.42) continue;
        const reach = 0.1 + 0.3 * smooth(0.42, 0.8, i / cols) * hash(i, 3) ** 0.7;
        strands.push({ x: i, len: Math.round((reach * h) / cell), ph: r * 40 });
      }
    };

    const put = (c: number, g: number, r: number, gr: number, b: number, a: number) => {
      glyph[c] = g;
      col[c * 3] = r;
      col[c * 3 + 1] = gr;
      col[c * 3 + 2] = b;
      alpha[c] = a;
    };
    /** lay a colour over what is already in a cell */
    const over = (c: number, g: number, rgb: RGB, a: number, opacity: number, mark = 0.45) => {
      col[c * 3] += (rgb[0] - col[c * 3]) * a;
      col[c * 3 + 1] += (rgb[1] - col[c * 3 + 1]) * a;
      col[c * 3 + 2] += (rgb[2] - col[c * 3 + 2]) * a;
      alpha[c] += (opacity - alpha[c]) * a;
      if (a > mark) glyph[c] = g;
    };

    const sx = new Float32Array(SPINE), sy = new Float32Array(SPINE);
    const tx = new Float32Array(SPINE), ty = new Float32Array(SPINE);

    const drawKoi = (k: Koi, t: number) => {
      const L = k.len * unit, W = k.wid * unit;
      const step = L / (SPINE - 1);
      // walk back along the lap so the spine keeps its length at any speed
      let tau = t;
      let [px, py] = lapPoint(k, tau);
      px *= w; py *= h;
      sx[0] = px; sy[0] = py;
      const dt = Math.abs(k.lap) / 1800;
      for (let i = 1; i < SPINE; i++) {
        let need = step;
        for (let guard = 0; guard < 60 && need > 0; guard++) {
          tau -= dt * Math.sign(k.lap);
          const [qx, qy] = lapPoint(k, tau);
          const d = Math.hypot(qx * w - px, qy * h - py);
          px = qx * w; py = qy * h;
          need -= d;
        }
        sx[i] = px; sy[i] = py;
      }
      // the swimming wave: barely there at the head, wide and slow in the tail
      for (let i = 0; i < SPINE; i++) {
        const a = Math.max(0, i - 1), b = Math.min(SPINE - 1, i + 1);
        const dx = sx[a] - sx[b], dy = sy[a] - sy[b];
        const m = Math.hypot(dx, dy) || 1;
        tx[i] = dx / m; ty[i] = dy / m;
      }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i < SPINE; i++) {
        const u = i / (SPINE - 1);
        const sway =
          L * (0.012 + 0.17 * u ** 2.3) * Math.sin(TAU * (t * k.beat - u * 1.15) + k.seed) +
          L * 0.05 * u ** 3 * Math.sin(TAU * (t * k.beat * 0.47 - u * 0.7) + k.seed * 2);
        sx[i] += -ty[i] * sway;
        sy[i] += tx[i] * sway;
        x0 = Math.min(x0, sx[i]); x1 = Math.max(x1, sx[i]);
        y0 = Math.min(y0, sy[i]); y1 = Math.max(y1, sy[i]);
      }
      for (let i = 0; i < SPINE; i++) {
        const a = Math.max(0, i - 1), b = Math.min(SPINE - 1, i + 1);
        const dx = sx[a] - sx[b], dy = sy[a] - sy[b];
        const m = Math.hypot(dx, dy) || 1;
        tx[i] = dx / m; ty[i] = dy / m;
      }
      const reach = W * 2.2;
      const i0 = Math.max(0, Math.floor((x0 - reach) / cell)), i1 = Math.min(cols - 1, Math.ceil((x1 + reach) / cell));
      const j0 = Math.max(0, Math.floor((y0 - reach) / cell)), j1 = Math.min(rows - 1, Math.ceil((y1 + reach) / cell));
      const dim = (1 - 0.5 * k.depth) * (1 - 0.45 * light.night);
      const soft = cell * 0.7;

      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const c = j * cols + i;
          if (fade[c] < 0.02) continue;
          const cx = (i + 0.5) * cell, cy = (j + 0.5) * cell;
          let best = 1e9, bi = 0;
          for (let s = 0; s < SPINE; s++) {
            const d = (cx - sx[s]) ** 2 + (cy - sy[s]) ** 2;
            if (d < best) { best = d; bi = s; }
          }
          if (best > reach * reach) continue;
          // along the spine, and sideways from it
          const along = (cx - sx[bi]) * tx[bi] + (cy - sy[bi]) * ty[bi];
          const u = clamp((bi - along / step) / (SPINE - 1));
          const side = -(cx - sx[bi]) * ty[bi] + (cy - sy[bi]) * tx[bi];
          const d = Math.abs(side);

          // pectoral fins, a pair of small fans behind the head
          const fu = (u - 0.17) / 0.11;
          if (fu > 0 && fu < 1) {
            const span = W * (1 + 1.1 * Math.sin(fu * Math.PI) ** 0.8);
            if (d > W * 0.8 && d < span) {
              const a = 0.5 * (1 - (d - W) / (span - W + 1)) * dim;
              over(c, stroke(tx[bi] + (side > 0 ? -ty[bi] : ty[bi]) * 0.8, ty[bi] + (side > 0 ? tx[bi] : -tx[bi]) * 0.8), mix(light.bright, [250, 236, 214], 0.75), a, 0.75);
            }
          }

          const hw = halfWidth(u) * W;
          const cover = clamp((hw - d) / soft + 0.5);
          if (cover <= 0) {
            // a soft shadow in the water around the body lifts it off the ripples
            if (u < BODY + 0.1) alpha[c] *= 0.45 + 0.55 * clamp((d - hw) / (cell * 2.2));
            continue;
          }

          if (u >= BODY) {
            // the tail: sheer, split down the middle, fraying out to nothing
            const s = (u - BODY) / (1 - BODY);
            const fork = W * 1.05 * Math.max(0, s - 0.3) ** 1.2;
            const open = clamp((d - fork) / soft + 0.5);
            const ray = 0.72 + 0.28 * Math.sin((side / W) * 7 + k.seed);
            const a = cover * open * ray * (1 - s ** 2.2) * (0.9 - 0.25 * s) * dim;
            if (a < 0.03) continue;
            const base: RGB = k.coat === "kohaku" ? [252, 236, 222] : k.coat === "yamabuki" ? [255, 214, 130] : [226, 228, 232];
            over(c, stroke(tx[bi], ty[bi]), mix(base, light.bright, 0.1 + 0.3 * s), clamp(Math.sqrt(a) * 1.05), 0.5 + 0.9 * Math.sqrt(a), 0.2);
            continue;
          }

          let coat: RGB;
          const s = u / BODY, e = d / (hw + 0.001);
          if (k.coat === "kohaku") {
            const patch = noise(s * 3.4 + k.seed, (side / W) * 0.9 + k.seed) + 0.25 * Math.sin(s * 9 + k.seed);
            coat = patch > 0.46 && s < 0.94 ? [232, 78, 40] : [250, 242, 230];
          } else if (k.coat === "yamabuki") {
            coat = mix([238, 160, 44], [255, 214, 110], noise(s * 5, k.seed) * 0.6 + (1 - e) * 0.4);
          } else {
            coat = mix([168, 172, 176], [232, 232, 228], 1 - e);
          }
          // rounder in the middle, shaded at the flanks, sunk a little into the water
          const shade = (0.62 + 0.38 * (1 - e * e)) * dim;
          coat = mix([coat[0] * shade, coat[1] * shade, coat[2] * shade], light.deep, 0.12 + 0.4 * k.depth);
          over(c, e < 0.6 ? 5 : 4, coat, cover * (1 - 0.25 * k.depth), 1.15);
        }
      }
    };

    const frame = (t: number) => {
      const { night, warm, deep, bright, glint } = light;
      const lit = 1 - night;
      const moonX = 0.7 * w, moonY = 0.3 * h;

      // water
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const c = j * cols + i;
          if (fade[c] < 0.02) { alpha[c] = 0; continue; }
          const X = ((i + 0.5) * cell) / unit, Y = ((j + 0.5) * cell) / unit;
          const f1 = Math.sin(X * 6.2 + Y * 9.4 + 1.5 * Math.sin(Y * 5.1 - t * 0.31) - t * 0.42);
          const f2 = Math.sin(X * 11.3 - Y * 4.2 + 1.2 * Math.sin(X * 6.7 + t * 0.27) + t * 0.33);
          const f3 = Math.sin(X * 2.1 + Y * 3.3 + t * 0.17);
          let ca = Math.max(0, (f1 + f2) * 0.5) ** 2.6;
          // sunlight falls from the upper side; at night the moon lays one patch on the water
          const sun = 0.7 + 0.5 * (1 - (j + 0.5) / rows);
          const moon = Math.exp(-(((i + 0.5) * cell - moonX) ** 2 + ((j + 0.5) * cell - moonY) ** 2) / (0.2 * unit) ** 2);
          ca *= lit * sun + night * (0.35 + 2.2 * moon);
          const v = clamp(0.34 + 0.16 * f3 + ca * 0.95);
          const rgb = mix(deep, bright, v);
          let g = WATER[Math.min(WATER.length - 1, Math.floor(v * WATER.length))];
          let a = 0.42 + 0.5 * v;
          if (ca > 0.62 && hash(i * 1.3 + Math.floor(t * 3 + hash(i, j) * 9), j) > 0.86 - 0.1 * lit) {
            rgb[0] = glint[0]; rgb[1] = glint[1]; rgb[2] = glint[2];
            g = 6; a = 1;
          }
          put(c, g, rgb[0], rgb[1], rgb[2], a);
        }
      }

      // deepest fish first
      for (let k = KOI.length - 1; k >= 0; k--) drawKoi(KOI[k], t);

      // lily pads, with a notch and veins, then the lotus
      const padDark = mix(mix([34, 104, 52], [10, 40, 42], night), [70, 80, 40], warm * 0.3);
      const padLight = mix(mix([120, 190, 96], [34, 80, 78], night), [170, 160, 80], warm * 0.3);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const c = j * cols + i;
          if (fade[c] < 0.02) continue;
          const p = PADS[pad[c]];
          if (p) {
            const dx = (i + 0.5) * cell - p.x * w, dy = (j + 0.5) * cell - p.y * h;
            const r = Math.hypot(dx, dy) / (p.r * unit);
            const a = Math.atan2(dy, dx) - p.turn;
            const wedge = Math.abs(((a % TAU) + TAU + Math.PI) % TAU - Math.PI);
            if (wedge > 0.17 * (1.2 - r) || r < 0.1) {
              const vein = Math.abs(Math.sin(a * 5.5)) < 0.3 && r > 0.15;
              const rgb = mix(padDark, padLight, clamp(0.25 + 0.5 * r + (vein ? 0.3 : 0) + 0.15 * Math.sin(dx * 0.05 + t * 0.4)));
              put(c, vein ? stroke(dx, dy) : r > 0.86 ? 3 : 4, rgb[0], rgb[1], rgb[2], 0.92);
            }
          }
          const f = LOTUS[flower[c]];
          if (f) {
            // open by day, drawn in to a bud at night
            const R = f.r * unit * (1 - 0.42 * night);
            const dx = (i + 0.5) * cell - f.x * w, dy = (j + 0.5) * cell - f.y * h;
            const r = Math.hypot(dx, dy) / R;
            const petal = 0.62 + 0.38 * Math.abs(Math.cos((Math.atan2(dy, dx) * f.petals) / 2 + 0.4));
            if (r < petal) {
              const heart = r < 0.22;
              const pink = mix(mix([236, 112, 150], [120, 60, 104], night), [250, 214, 224], clamp(r / petal) ** 2 * 0.7);
              const rgb: RGB = heart ? mix([250, 208, 80], [150, 120, 70], night) : pink;
              put(c, heart ? 6 : r / petal > 0.7 ? 3 : 5, rgb[0], rgb[1], rgb[2], 0.96);
            }
          }
        }
      }

      // willow strands, swaying from where they hang
      const leaf = mix(mix([176, 196, 70], [36, 70, 60], night), [220, 170, 70], warm * 0.4);
      for (const s of strands) {
        for (let j = 0; j < s.len && j < rows; j++) {
          const droop = j / Math.max(1, s.len);
          const lean = Math.sin(t * 0.5 + s.ph + droop * 1.6) * 1.6 * droop * droop;
          const i = Math.round(s.x + lean);
          if (i < 0 || i >= cols) continue;
          const c = j * cols + i;
          if (fade[c] < 0.02) continue;
          const tick = hash(s.x, j);
          if (tick < 0.22) continue;
          const g = tick > 0.8 ? (hash(j, s.x) > 0.5 ? 8 : 10) : 7;
          const b = 0.6 + 0.4 * hash(s.x + 1, j);
          over(c, g, [leaf[0] * b, leaf[1] * b, leaf[2] * b], 0.85 * (1 - 0.6 * droop ** 3), 0.9);
        }
      }

      // fireflies, once it is dark
      if (night > 0.3) {
        for (let n = 0; n < 9; n++) {
          const x = 0.5 + 0.45 * Math.sin(t * 0.05 * (1 + n * 0.13) + n * 2.1) + 0.04 * Math.sin(t * 0.9 + n);
          const y = 0.45 + 0.35 * Math.cos(t * 0.04 * (1 + n * 0.17) + n * 1.3) + 0.03 * Math.cos(t * 1.1 + n * 3);
          const i = Math.floor(x * cols), j = Math.floor(y * rows);
          if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
          const glow = Math.max(0, Math.sin(t * 1.3 + n * 1.9)) ** 2 * night;
          if (glow > 0.1) over(j * cols + i, 6, [255, 226, 130], glow, 1);
        }
      }

      // paint
      ctx.clearRect(0, 0, w, h);
      const strength = 0.9 - 0.2 * night;
      for (let j = 0; j < rows; j++) {
        const y = (j + 0.5) * cell;
        for (let i = 0; i < cols; i++) {
          const c = j * cols + i;
          const a = Math.min(1, alpha[c] * fade[c] * strength);
          if (a < 0.02) continue;
          ctx.fillStyle = `rgba(${col[c * 3] | 0},${col[c * 3 + 1] | 0},${col[c * 3 + 2] | 0},${a.toFixed(2)})`;
          ctx.fillText(G[glyph[c]], (i + 0.5) * cell, y);
        }
      }
    };

    size();
    let raf = 0, last = 0, seen = true;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!seen || document.hidden || now - last < 40) return;
      last = now;
      frame(now / 1000);
    };
    if (still) frame(12);
    else raf = requestAnimationFrame(loop);

    const onResize = () => {
      size();
      if (still) frame(12);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    io.observe(canvas);
    // follow the clock
    const clock = window.setInterval(() => {
      light = lightAt(currentHour());
      if (still) frame(12);
    }, 60_000);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.clearInterval(clock);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
