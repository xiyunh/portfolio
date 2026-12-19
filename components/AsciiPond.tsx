"use client";

import { useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────
//  A koi pond drawn as a grid of marks, for the back of the hero.
//
//  Every cell of a fine grid gets a colour and a mark each frame:
//  water first, then shadows, the koi, lily pads, lotus and willow.
//  The picture is painted twice: once soft and dim as a glow, and
//  once through the marks (dashes in the dark, dots in the light,
//  slanted strokes for fins, veins and leaves). The grid thins out
//  toward its edges, so the pond dissolves into the page.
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

// marks, by index
const DASH = 0, DOT = 1, BEAD = 2, DISC = 3, STAR = 4, BAR_V = 5, BAR_UP = 6, BAR_H = 7, BAR_DOWN = 8;
const MARKS = 9;
/** leave the mark to be chosen from how bright the cell is */
const AUTO = 255;

/** the stroke that best follows a direction on screen (y points down) */
function stroke(dx: number, dy: number) {
  let a = Math.atan2(dy, dx);
  if (a < 0) a += Math.PI;
  if (a < Math.PI / 8 || a >= (Math.PI * 7) / 8) return BAR_H;
  if (a < (Math.PI * 3) / 8) return BAR_DOWN;
  if (a < (Math.PI * 5) / 8) return BAR_V;
  return BAR_UP;
}

/** one white tile per mark, side by side */
function markAtlas(s: number) {
  const a = document.createElement("canvas");
  a.width = s * MARKS;
  a.height = s;
  const c = a.getContext("2d");
  if (!c) return a;
  c.fillStyle = c.strokeStyle = "#fff";
  c.lineCap = "round";
  const dot = (k: number, r: number) => {
    c.beginPath();
    c.arc(k * s + s / 2, s / 2, r * s, 0, TAU);
    c.fill();
  };
  const bar = (k: number, ang: number, len: number, wid: number) => {
    c.lineWidth = wid * s;
    c.beginPath();
    c.moveTo(k * s + s / 2 - Math.cos(ang) * len * s, s / 2 - Math.sin(ang) * len * s);
    c.lineTo(k * s + s / 2 + Math.cos(ang) * len * s, s / 2 + Math.sin(ang) * len * s);
    c.stroke();
  };
  bar(DASH, 0, 0.26, 0.2);
  dot(DOT, 0.25);
  dot(BEAD, 0.35);
  dot(DISC, 0.44);
  // a four-point glint
  bar(STAR, 0, 0.42, 0.2);
  bar(STAR, Math.PI / 2, 0.42, 0.2);
  dot(STAR, 0.26);
  bar(BAR_V, Math.PI / 2, 0.36, 0.3);
  bar(BAR_UP, -Math.PI / 4, 0.4, 0.3);
  bar(BAR_H, 0, 0.36, 0.3);
  bar(BAR_DOWN, Math.PI / 4, 0.4, 0.3);
  return a;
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
  /** seconds per lap (negative swims the other way), and where in the lap it starts */
  lap: number; at: number;
  /** tail beats per second */
  beat: number;
  /** 0 at the surface, 1 deep: deeper fish are dimmer */
  depth: number;
  seed: number;
};

const KOI: Koi[] = [
  { coat: "kohaku", len: 0.42, wid: 0.036, cx: 0.6, cy: 0.52, rx: 0.3, ry: 0.3, lap: 52, at: 0.1, beat: 0.6, depth: 0, seed: 3 },
  { coat: "yamabuki", len: 0.36, wid: 0.031, cx: 0.5, cy: 0.5, rx: 0.4, ry: 0.27, lap: -64, at: 0.55, beat: 0.68, depth: 0.25, seed: 11 },
  { coat: "shiro", len: 0.3, wid: 0.026, cx: 0.68, cy: 0.6, rx: 0.24, ry: 0.3, lap: 72, at: 0.8, beat: 0.54, depth: 0.7, seed: 23 },
];

const PADS = [
  { x: 0.84, y: 0.2, r: 0.1, turn: 0.6 },
  { x: 0.94, y: 0.3, r: 0.085, turn: 2.4 },
  { x: 0.78, y: 0.36, r: 0.07, turn: 4.4 },
  { x: 0.88, y: 0.44, r: 0.078, turn: 1.3 },
  { x: 0.97, y: 0.52, r: 0.06, turn: 5.6 },
  { x: 0.73, y: 0.24, r: 0.045, turn: 3.6 },
  { x: 0.96, y: 0.76, r: 0.09, turn: 3.3 },
  { x: 0.86, y: 0.86, r: 0.062, turn: 5.2 },
  { x: 0.76, y: 0.93, r: 0.045, turn: 0.9 },
  { x: 0.05, y: 0.86, r: 0.085, turn: 0.2 },
  { x: 0.15, y: 0.95, r: 0.055, turn: 2.9 },
  { x: 0.03, y: 0.68, r: 0.05, turn: 4.1 },
  { x: 0.44, y: 0.95, r: 0.05, turn: 1.9 },
];
/** open flowers, and buds (no petals) */
const LOTUS = [
  { x: 0.87, y: 0.15, r: 0.062, petals: 9 },
  { x: 0.8, y: 0.39, r: 0.042, petals: 7 },
  { x: 0.92, y: 0.4, r: 0.02, petals: 0 },
  { x: 0.75, y: 0.27, r: 0.016, petals: 0 },
  { x: 0.07, y: 0.82, r: 0.018, petals: 0 },
];

/** where a koi is on its lap at time t: a lazy figure with a wobble */
function lapPoint(k: Koi, t: number): [number, number] {
  const a = TAU * (t / k.lap + k.at);
  return [
    k.cx + k.rx * (Math.sin(a) * 0.82 + Math.sin(a * 2 + k.seed) * 0.18),
    k.cy + k.ry * (Math.cos(a) * 0.72 + Math.sin(a * 3 + k.seed * 2) * 0.28),
  ];
}

const SPINE = 40;
/** how much of the length is body; the rest is tail */
const BODY = 0.54;

/** half-width of a koi at u along its length (0 nose, 1 tail tips), in widths */
function halfWidth(u: number) {
  if (u < BODY) {
    const s = u / BODY;
    if (s < 0.26) return Math.sqrt(1 - (1 - s / 0.26) ** 2) * (0.82 + 0.18 * (s / 0.26));
    return 0.13 + 0.87 * Math.cos(((s - 0.26) / 0.74) * (Math.PI / 2)) ** 1.15;
  }
  // the tail opens slowly into two long trailing lobes
  const s = (u - BODY) / (1 - BODY);
  return 0.13 + 1.7 * s ** 0.8 * (1 - 0.28 * s ** 4);
}

type Light = {
  night: number;
  warm: number;
  deep: RGB; mid: RGB; bright: RGB; glint: RGB;
};

/** the light for an hour of the day, 0–24 */
function lightAt(hour: number): Light {
  // height of the sun, roughly: up at 6, highest at 13, down at 20
  const sun = Math.cos(((hour - 13) / 24) * TAU);
  const night = 1 - smooth(-0.32, 0.22, sun);
  const warm = Math.exp(-(((sun + 0.05) / 0.2) ** 2));
  return {
    night,
    warm,
    deep: mix(mix([8, 62, 56], [2, 8, 26], night), [40, 26, 34], warm * 0.5),
    mid: mix(mix([24, 128, 104], [10, 34, 84], night), [120, 80, 70], warm * 0.5),
    bright: mix(mix([150, 236, 190], [110, 160, 226], night), [255, 190, 120], warm * 0.65),
    glint: mix(mix([246, 255, 250], [206, 224, 255], night), [255, 226, 176], warm * 0.7),
  };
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

    // the picture, one pixel per cell, and the same picture cut through the marks
    const small = document.createElement("canvas");
    const sctx = small.getContext("2d");
    const cut = document.createElement("canvas");
    const cctx = cut.getContext("2d");
    if (!sctx || !cctx) return;

    let w = 0, h = 0, unit = 0, cell = 8, cs = 8, cols = 0, rows = 0;
    let atlas: HTMLCanvasElement | null = null;
    let image: ImageData | null = null;
    // per cell: mark, colour
    let mark = new Uint8Array(0);
    let col = new Float32Array(0);
    // per cell, fixed until the next resize: how visible the pond is here,
    // which pad or flower covers it, and how much pad shadow falls on it
    let fade = new Float32Array(0);
    let pad = new Int8Array(0);
    let flower = new Int8Array(0);
    let shadow = new Float32Array(0);
    let canopy = new Float32Array(0);
    let strands: { x: number; len: number; ph: number }[] = [];
    let light = lightAt(currentHour());

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      unit = Math.min(w, h);
      // whole device pixels per cell, so the marks stay crisp
      cs = Math.max(6, Math.round((w < 640 ? 6.5 : 7.5) * dpr));
      cell = cs / dpr;
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);
      canvas.width = cut.width = cols * cs;
      canvas.height = cut.height = rows * cs;
      canvas.style.width = `${cols * cell}px`;
      canvas.style.height = `${rows * cell}px`;
      small.width = cols;
      small.height = rows;
      image = sctx.createImageData(cols, rows);
      atlas = markAtlas(cs);
      const n = cols * rows;
      mark = new Uint8Array(n);
      col = new Float32Array(n * 3);
      fade = new Float32Array(n);
      pad = new Int8Array(n).fill(-1);
      flower = new Int8Array(n).fill(-1);
      shadow = new Float32Array(n);
      canopy = new Float32Array(n);
      const narrow = w < 768;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = (i + 0.5) / cols, y = (j + 0.5) / rows;
          // soft on every side, and quieter where the words sit
          const edge =
            smooth(0, 0.13, x) * smooth(0, 0.09, 1 - x) * smooth(0.03, 0.2, y) * smooth(0, 0.22, 1 - y);
          const words = narrow ? 0.42 : 0.24 + 0.76 * smooth(0.26, 0.68, x);
          // a ragged shoreline rather than a straight fade
          const rag = 0.85 + 0.3 * noise(x * 7, y * 7);
          const c = j * cols + i;
          fade[c] = clamp(edge * rag * 1.15) * words;
          const px = (i + 0.5) * cell, py = (j + 0.5) * cell;
          PADS.forEach((p, k) => {
            const d = Math.hypot(px - p.x * w, py - p.y * h) / (p.r * unit);
            if (d < 1) pad[c] = k;
            // the pad's shadow lies down and to the right of it
            const sd = Math.hypot(px - p.x * w - 0.014 * unit, py - p.y * h - 0.02 * unit) / (p.r * unit);
            shadow[c] = Math.max(shadow[c], 1 - smooth(0.82, 1.12, sd));
          });
          LOTUS.forEach((f, k) => {
            if (Math.hypot(px - f.x * w, py - f.y * h) < f.r * unit) flower[c] = k;
          });
          // willow leaves crowd in along the top right
          const reach = 0.02 + 0.13 * smooth(0.36, 0.9, x) * (0.5 + noise(x * 9, 3));
          canopy[c] = 1 - smooth(reach * 0.5, reach, y + 0.05 * (noise(x * 30, y * 30) - 0.5));
        }
      }
      // long strands hanging from the canopy
      strands = [];
      for (let i = Math.floor(cols * 0.4); i < cols; i += 2) {
        const r = hash(i, 7);
        if (r < 0.3) continue;
        const reach = 0.1 + 0.34 * smooth(0.4, 0.82, i / cols) * hash(i, 3) ** 0.6;
        strands.push({ x: i, len: Math.round((reach * h) / cell), ph: r * 40 });
      }
    };

    /** lay a colour over what is already in a cell */
    const over = (c: number, g: number, rgb: RGB, a: number, markAt = 0.4) => {
      col[c * 3] += (rgb[0] - col[c * 3]) * a;
      col[c * 3 + 1] += (rgb[1] - col[c * 3 + 1]) * a;
      col[c * 3 + 2] += (rgb[2] - col[c * 3 + 2]) * a;
      if (a > markAt) mark[c] = g;
    };

    const sx = new Float32Array(SPINE), sy = new Float32Array(SPINE);
    const tx = new Float32Array(SPINE), ty = new Float32Array(SPINE);
    const tangents = () => {
      for (let i = 0; i < SPINE; i++) {
        const a = Math.max(0, i - 1), b = Math.min(SPINE - 1, i + 1);
        const dx = sx[a] - sx[b], dy = sy[a] - sy[b];
        const m = Math.hypot(dx, dy) || 1;
        tx[i] = dx / m;
        ty[i] = dy / m;
      }
    };

    /** a koi, or (cast = true) the shadow it throws on the pond floor */
    const drawKoi = (k: Koi, t: number, cast: boolean) => {
      const L = k.len * unit, W = k.wid * unit;
      const step = L / (SPINE - 1);
      // walk back along the lap so the spine keeps its length at any speed
      let tau = t;
      let [px, py] = lapPoint(k, tau);
      px *= w; py *= h;
      sx[0] = px; sy[0] = py;
      const dt = Math.abs(k.lap) / 2400;
      for (let i = 1; i < SPINE; i++) {
        let need = step;
        for (let guard = 0; guard < 60 && need > 0; guard++) {
          tau -= dt * Math.sign(k.lap);
          const [qx, qy] = lapPoint(k, tau);
          need -= Math.hypot(qx * w - px, qy * h - py);
          px = qx * w; py = qy * h;
        }
        sx[i] = px; sy[i] = py;
      }
      tangents();
      // the swimming wave: barely there at the head, wide and slow in the tail
      const off = cast ? (1 - k.depth) * unit : 0;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i < SPINE; i++) {
        const u = i / (SPINE - 1);
        const sway =
          L * (0.01 + 0.15 * u ** 2.2) * Math.sin(TAU * (t * k.beat - u * 1.2) + k.seed) +
          L * 0.06 * u ** 3 * Math.sin(TAU * (t * k.beat * 0.43 - u * 0.7) + k.seed * 2);
        sx[i] += -ty[i] * sway + off * 0.018;
        sy[i] += tx[i] * sway + off * 0.028;
        x0 = Math.min(x0, sx[i]); x1 = Math.max(x1, sx[i]);
        y0 = Math.min(y0, sy[i]); y1 = Math.max(y1, sy[i]);
      }
      tangents();
      const reach = W * 2.4;
      const i0 = Math.max(0, Math.floor((x0 - reach) / cell)), i1 = Math.min(cols - 1, Math.ceil((x1 + reach) / cell));
      const j0 = Math.max(0, Math.floor((y0 - reach) / cell)), j1 = Math.min(rows - 1, Math.ceil((y1 + reach) / cell));
      const dim = (1 - 0.42 * k.depth) * (1 - 0.4 * light.night);
      const soft = cell * 0.8;
      // light comes from the upper left
      const lx = -0.6, ly = -0.8;

      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const c = j * cols + i;
          if (fade[c] < 0.01) continue;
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
          const hw = halfWidth(u) * W;
          const cover = clamp((hw - d) / soft + 0.5);

          if (cast) {
            if (cover > 0 && u < BODY + 0.12) {
              const a = cover * (0.42 - 0.2 * k.depth);
              col[c * 3] *= 1 - a; col[c * 3 + 1] *= 1 - a; col[c * 3 + 2] *= 1 - a;
            }
            continue;
          }

          // pectoral fins, a pair of fans swept back behind the head
          const fu = (u - 0.14) / 0.14;
          if (fu > 0 && fu < 1 && d > hw * 0.7) {
            const span = W * (1 + 1.25 * Math.sin(fu ** 0.7 * Math.PI) ** 0.9);
            if (d < span) {
              const a = (0.72 - 0.4 * ((d - hw) / (span - hw + 1))) * dim;
              const out = side > 0 ? 1 : -1;
              over(c, stroke(tx[bi] * -0.6 + -ty[bi] * out, ty[bi] * -0.6 + tx[bi] * out), mix([255, 240, 220], light.mid, 0.3), a, 0.2);
            }
          }
          if (cover <= 0) continue;

          if (u >= BODY) {
            // the tail: sheer, split down the middle, fraying out to nothing
            const s = (u - BODY) / (1 - BODY);
            const fork = W * 1.15 * Math.max(0, s - 0.28) ** 1.15;
            const open = clamp((d - fork) / soft + 0.5);
            const ray = 0.7 + 0.3 * Math.sin((side / W) * 8 + k.seed);
            const a = cover * open * ray * (1 - s ** 2.4) * (0.92 - 0.3 * s) * dim;
            if (a < 0.04) continue;
            const base: RGB = k.coat === "kohaku" ? [255, 232, 214] : k.coat === "yamabuki" ? [255, 206, 120] : [228, 232, 238];
            over(c, stroke(tx[bi], ty[bi]), mix(base, light.mid, 0.1 + 0.4 * s), clamp(Math.sqrt(a)), 0.2);
            continue;
          }

          let coat: RGB;
          const s = u / BODY, e = d / (hw + 0.001);
          if (k.coat === "kohaku") {
            const patch = noise(s * 3.2 + k.seed, (side / W) * 0.8 + k.seed) + 0.22 * Math.sin(s * 8 + k.seed);
            coat = (patch > 0.5 && s < 0.94) || (s < 0.2 && e < 0.75) ? [236, 70, 34] : [252, 246, 236];
          } else if (k.coat === "yamabuki") {
            coat = mix([236, 150, 30], [255, 216, 96], noise(s * 5, k.seed) * 0.5 + (1 - e) * 0.5);
          } else {
            coat = mix([150, 158, 166], [236, 238, 236], 1 - e);
          }
          // round across the back, lit from one side, sunk a little into the water
          const out = side > 0 ? 1 : -1;
          const facing = (-ty[bi] * out) * lx + (tx[bi] * out) * ly;
          const shade = clamp((0.6 + 0.4 * (1 - e * e) + 0.22 * facing * e) * dim, 0, 1.1);
          const spine = e < 0.16 && s > 0.3 && s < 0.82 ? 0.86 : 1;
          coat = mix([coat[0] * shade * spine, coat[1] * shade * spine, coat[2] * shade * spine], light.mid, 0.08 + 0.34 * k.depth);
          over(c, e < 0.72 ? DISC : BEAD, coat, cover * (1 - 0.2 * k.depth), 0.3);
        }
      }
    };

    const frame = (t: number) => {
      if (!image || !atlas) return;
      const { night, warm, deep, mid, bright, glint } = light;
      const lit = 1 - night;
      const moonX = 0.68 * w, moonY = 0.3 * h;

      // water
      for (let j = 0; j < rows; j++) {
        const Y = ((j + 0.5) * cell) / unit;
        for (let i = 0; i < cols; i++) {
          const c = j * cols + i;
          if (fade[c] < 0.01) continue;
          const X = ((i + 0.5) * cell) / unit;
          // long ripples running down the pond, bent by slower ones
          const wx = X + 0.05 * Math.sin(Y * 7 + t * 0.3) + 0.025 * Math.sin(Y * 17 - t * 0.45);
          const wy = Y + 0.05 * Math.sin(X * 6 - t * 0.24);
          const swell = noise(wx * 2.2 + t * 0.04, wy * 2.2 - t * 0.03);
          const a = Math.sin((wx * 0.8 + wy * 1.25) * 13 + swell * 6 - t * 0.5);
          const b = Math.sin((wx * 1.4 - wy * 0.55) * 9 + t * 0.34 + a * 1.2);
          let ca = Math.max(0, a * 0.62 + b * 0.38) ** 1.7 * (0.25 + 0.75 * swell) * 0.8;
          // the sun falls from the upper left; at night the moon lays one patch on the water
          const sun = 0.55 + 0.85 * clamp(1 - (X * 0.35 + Y * 0.75));
          const moon = Math.exp(-(((i + 0.5) * cell - moonX) ** 2 + ((j + 0.5) * cell - moonY) ** 2) / (0.22 * unit) ** 2);
          ca *= lit * sun + night * (0.3 + 2.4 * moon);
          const body = clamp(0.28 + 0.34 * swell + 0.1 * a + 0.12 * lit * (sun - 0.9));
          const sh = 1 - 0.5 * shadow[c];
          // the pond floor shows through in long brown drifts, and the sun
          // warms the water under the willow
          const floor = lit * 0.42 * smooth(0.5, 0.8, noise(X * 2.6 + Y * 2.2 + 9, Y * 4.4 - X * 3.1)) * (1 - ca);
          const glow = lit * 0.55 * clamp(1.05 - (X * 0.3 + Y * 1.25)) ** 2 * (0.5 + swell);
          let r = (deep[0] + (mid[0] - deep[0]) * body + (bright[0] - mid[0]) * ca + (112 - mid[0]) * floor + 120 * glow) * sh;
          let g = (deep[1] + (mid[1] - deep[1]) * body + (bright[1] - mid[1]) * ca + (84 - mid[1]) * floor * 0.6 + 104 * glow) * sh;
          let bl = (deep[2] + (mid[2] - deep[2]) * body + (bright[2] - mid[2]) * ca + (44 - mid[2]) * floor * 0.7 + 6 * glow) * sh;
          let m = AUTO;
          if (ca > 0.42 && sh > 0.8 && hash(i + Math.floor(t * 2.5 + hash(i, j) * 9) * 1.37, j) > 0.93 - 0.05 * lit) {
            const gold = hash(j, i) > 0.6 ? lit : 0;
            r = glint[0]; g = glint[1] - 30 * gold; bl = glint[2] - 110 * gold;
            m = hash(i, j) > 0.6 ? STAR : DISC;
          }
          col[c * 3] = r; col[c * 3 + 1] = g; col[c * 3 + 2] = bl;
          mark[c] = m;
        }
      }

      // shadows on the pond floor, then the fish, deepest first
      for (let k = KOI.length - 1; k >= 0; k--) drawKoi(KOI[k], t, true);
      for (let k = KOI.length - 1; k >= 0; k--) drawKoi(KOI[k], t, false);

      // lily pads, with a notch and veins, then the lotus
      const padDark = mix(mix([30, 108, 50], [8, 34, 40], night), [70, 76, 36], warm * 0.3);
      const padLight = mix(mix([132, 204, 92], [36, 86, 84], night), [190, 170, 80], warm * 0.3);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const c = j * cols + i;
          if (fade[c] < 0.01) continue;
          const p = PADS[pad[c]];
          if (p) {
            const dx = (i + 0.5) * cell - p.x * w, dy = (j + 0.5) * cell - p.y * h;
            const r = Math.hypot(dx, dy) / (p.r * unit);
            const a = Math.atan2(dy, dx) - p.turn;
            const wedge = Math.abs(((a % TAU) + TAU + Math.PI) % TAU - Math.PI);
            if (wedge > 0.2 * (1.15 - r) || r < 0.08) {
              const vein = Math.abs(Math.sin(a * 6.5)) < 0.26 && r > 0.12 && r < 0.94;
              // brighter toward the light, darker at the far rim, under a neighbour's shadow
              const lightSide = 0.5 - 0.5 * ((dx * 0.6 + dy * 0.8) / (p.r * unit));
              const tone = clamp(0.16 + 0.62 * lightSide + (vein ? 0.2 : 0) + (r > 0.9 ? 0.12 : 0) - 0.3 * shadow[c] * (pad[c] < PADS.length - 1 ? 0 : 0));
              const rgb = mix(padDark, padLight, tone);
              over(c, vein ? stroke(dx, dy) : BEAD, rgb, 1);
            }
          }
          const f = LOTUS[flower[c]];
          if (f) {
            const bud = f.petals === 0;
            // open by day, drawn in at night
            const R = f.r * unit * (bud ? 1 : 1 - 0.4 * night);
            const dx = (i + 0.5) * cell - f.x * w, dy = (j + 0.5) * cell - f.y * h;
            const r = Math.hypot(dx, dy) / R;
            const ang = Math.atan2(dy, dx);
            // two rings of petals, the inner one turned half a petal
            const outer = 0.6 + 0.4 * Math.abs(Math.cos((ang * f.petals) / 2 + 0.4));
            const inner = 0.34 + 0.24 * Math.abs(Math.cos((ang * f.petals) / 2 + 0.4 + Math.PI / 2));
            if (bud ? r < 1 : r < outer) {
              let rgb: RGB;
              if (bud) rgb = mix(mix([128, 22, 50], [64, 22, 54], night), [214, 90, 120], clamp(1 - r) * 0.6);
              else if (r < 0.16) rgb = mix([255, 214, 70], [160, 130, 70], night);
              else {
                const tip = r < inner ? r / inner : r / outer;
                const rose = r < inner ? ([196, 56, 92] as RGB) : ([140, 30, 62] as RGB);
                rgb = mix(mix(rose, [88, 36, 80], night), [244, 170, 190], tip ** 3 * 0.7);
              }
              over(c, r < 0.16 && !bud ? STAR : DISC, rgb, 1);
            }
          }
        }
      }

      // willow: a canopy of leaves along the top, and strands swaying below it
      const leaf = mix(mix([150, 190, 60], [30, 64, 56], night), [226, 170, 60], warm * 0.4);
      const leafLit = mix(mix([236, 226, 96], [60, 100, 90], night), [255, 200, 90], warm * 0.4);
      for (let j = 0; j < rows * 0.22; j++) {
        for (let i = 0; i < cols; i++) {
          const c = j * cols + i;
          if (fade[c] < 0.01 || canopy[c] < 0.05) continue;
          const b = hash(i, j);
          const sway = Math.sin(t * 0.6 + i * 0.3 + j * 0.2);
          over(c, b > 0.5 ? (sway > 0 ? BAR_UP : BAR_V) : b > 0.2 ? BAR_DOWN : BAR_V, mix(leaf, leafLit, b * b), canopy[c] * (0.55 + 0.45 * b), 0.3);
        }
      }
      for (const s of strands) {
        for (let j = 0; j < s.len && j < rows; j++) {
          const droop = j / Math.max(1, s.len);
          const lean = Math.sin(t * 0.5 + s.ph + droop * 1.6) * 2.4 * droop * droop;
          const i = Math.round(s.x + lean);
          if (i < 1 || i >= cols - 1) continue;
          const c = j * cols + i;
          if (fade[c] < 0.01) continue;
          const tick = hash(s.x, j);
          const tone = mix(leaf, leafLit, hash(s.x + 1, j) ** 2);
          const a = 0.9 * (1 - 0.5 * droop ** 3);
          over(c, BAR_V, tone, a * 0.8, 0.3);
          // leaves in pairs down the strand
          if (tick > 0.45) over(c + (tick > 0.72 ? 1 : -1), tick > 0.72 ? BAR_DOWN : BAR_UP, tone, a, 0.3);
        }
      }

      // fireflies, once it is dark
      if (night > 0.3) {
        for (let n = 0; n < 12; n++) {
          const x = 0.5 + 0.45 * Math.sin(t * 0.05 * (1 + n * 0.13) + n * 2.1) + 0.04 * Math.sin(t * 0.9 + n);
          const y = 0.45 + 0.35 * Math.cos(t * 0.04 * (1 + n * 0.17) + n * 1.3) + 0.03 * Math.cos(t * 1.1 + n * 3);
          const i = Math.floor(x * cols), j = Math.floor(y * rows);
          if (i < 1 || j < 1 || i >= cols - 1 || j >= rows - 1) continue;
          const glow = Math.max(0, Math.sin(t * 1.3 + n * 1.9)) ** 2 * night;
          if (glow < 0.1) continue;
          const c = j * cols + i;
          over(c, STAR, [255, 232, 140], glow, 0.1);
          for (const o of [-1, 1, -cols, cols]) over(c + o, DOT, [255, 220, 120], glow * 0.45, 2);
        }
      }

      // the picture, one pixel per cell
      const px = image.data;
      const strength = 0.95 - 0.12 * night;
      for (let c = 0, n = cols * rows; c < n; c++) {
        const a = fade[c];
        if (a < 0.01) { px[c * 4 + 3] = 0; continue; }
        const r = col[c * 3], g = col[c * 3 + 1], b = col[c * 3 + 2];
        px[c * 4] = r > 255 ? 255 : r;
        px[c * 4 + 1] = g > 255 ? 255 : g;
        px[c * 4 + 2] = b > 255 ? 255 : b;
        px[c * 4 + 3] = a * strength * 255;
        if (mark[c] === AUTO) {
          const lum = (r * 0.3 + g * 0.55 + b * 0.15) / 255;
          mark[c] = lum < 0.17 ? DASH : lum < 0.26 ? DOT : lum < 0.4 ? BEAD : DISC;
        }
      }
      sctx.putImageData(image, 0, 0);

      // cut the picture through the marks
      const W = cols * cs, H = rows * cs;
      cctx.globalCompositeOperation = "source-over";
      cctx.clearRect(0, 0, W, H);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const c = j * cols + i;
          if (fade[c] < 0.01) continue;
          cctx.drawImage(atlas, mark[c] * cs, 0, cs, cs, i * cs, j * cs, cs, cs);
        }
      }
      cctx.globalCompositeOperation = "source-in";
      cctx.imageSmoothingEnabled = false;
      cctx.drawImage(small, 0, 0, cols, rows, 0, 0, W, H);

      // a soft, dim wash of the picture, then the marks over it
      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = 0.66;
      ctx.drawImage(small, 0, 0, cols, rows, 0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.drawImage(cut, 0, 0);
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

    let lastW = canvas.parentElement?.clientWidth ?? 0, lastH = canvas.parentElement?.clientHeight ?? 0;
    const ro = new ResizeObserver(() => {
      const host = canvas.parentElement;
      if (!host || (host.clientWidth === lastW && host.clientHeight === lastH)) return;
      lastW = host.clientWidth;
      lastH = host.clientHeight;
      canvas.style.width = canvas.style.height = "";
      size();
      if (still) frame(12);
    });
    if (canvas.parentElement) ro.observe(canvas.parentElement);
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
