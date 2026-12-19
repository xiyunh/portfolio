// The chocolates themselves. Each `kind` in lib/chocolates.ts maps to one
// builder here that returns a small 3D model: origin at the centre of its
// base, sized to sit inside a 1 × 1 compartment.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ChocolateKind } from "@/lib/chocolates";

// deterministic randomness so the box looks the same on every visit
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── shared textures ──────────────────────────────────────────

let noiseTex: THREE.CanvasTexture | null = null;
/** fine grey noise, used as a bump map for cocoa dust, paper and sugar */
export function noiseTexture() {
  if (noiseTex) return noiseTex;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(256, 256);
  const r = rng(7);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 90 + r() * 165;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  noiseTex = new THREE.CanvasTexture(c);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
  return noiseTex;
}

// ── materials ────────────────────────────────────────────────

export const palette = {
  dark: 0x2a150d,
  milk: 0x6a3a22,
  gianduja: 0x8b5a36,
  blond: 0xc08a4c,
  caramel: 0xc98a34,
  white: 0xf0e3cd,
  rose: 0xc98a8e,
  blush: 0xe9c9c1,
  gold: 0xd0aa60,
  nut: 0xc99862,
  cup: 0x2c1811,
};

type Mats = ReturnType<typeof makeMaterials>;

export function makeMaterials() {
  const noise = noiseTexture();
  const tempered = (color: number, gloss = 0.5) =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.42 - gloss * 0.22,
      clearcoat: gloss,
      clearcoatRoughness: 0.28 - gloss * 0.16,
    });
  const fineNoise = noise.clone();
  fineNoise.repeat.set(4, 4);
  fineNoise.needsUpdate = true;

  return {
    dark: tempered(palette.dark, 0.6),
    darkGloss: tempered(palette.dark, 1),
    milk: tempered(palette.milk, 0.6),
    gianduja: tempered(palette.gianduja, 0.35),
    blond: tempered(palette.blond, 0.7),
    white: tempered(palette.white, 0.55),
    rose: tempered(palette.rose, 0.9),
    caramel: new THREE.MeshPhysicalMaterial({
      color: 0xb9772a,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    }),
    cocoa: new THREE.MeshStandardMaterial({
      color: 0x5c3523,
      roughness: 1,
      bumpMap: fineNoise,
      bumpScale: 3,
    }),
    gilded: new THREE.MeshStandardMaterial({
      color: 0xa9793f,
      metalness: 0.55,
      roughness: 0.5,
      bumpMap: fineNoise,
      bumpScale: 0.9,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: palette.gold,
      metalness: 1,
      roughness: 0.3,
      side: THREE.DoubleSide,
    }),
    nut: new THREE.MeshStandardMaterial({ color: palette.nut, roughness: 0.75, flatShading: true }),
    nutSkin: new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.8, flatShading: true }),
    almond: new THREE.MeshStandardMaterial({ color: 0xb87b45, roughness: 0.6, bumpMap: fineNoise, bumpScale: 0.6 }),
    salt: new THREE.MeshStandardMaterial({ color: 0xfbf7ef, roughness: 0.35, flatShading: true }),
    berry: new THREE.MeshStandardMaterial({ color: 0xc0647a, roughness: 0.9 }),
    cup: new THREE.MeshStandardMaterial({
      color: palette.cup,
      roughness: 0.78,
      side: THREE.DoubleSide,
    }),
  };
}

// ── geometry helpers ─────────────────────────────────────────

/** height of a superellipse dome at distance d from its axis */
function domeY(d: number, r: number, h: number, p: number) {
  const q = Math.min(1, Math.max(0, d / r));
  const a = Math.acos(Math.pow(q, 1 / p));
  return h * Math.pow(Math.sin(a), p);
}

/** a moulded dome with a small foot, as a lathe */
function domeGeometry(r: number, h: number, p = 0.8, radial = 72) {
  const pts: THREE.Vector2[] = [new THREE.Vector2(r * 0.94, 0), new THREE.Vector2(r, 0.025)];
  const n = 28;
  for (let i = 1; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2);
    pts.push(
      new THREE.Vector2(
        Math.max(1e-4, r * Math.pow(Math.cos(a), p)),
        0.025 + (h - 0.025) * Math.pow(Math.sin(a), p),
      ),
    );
  }
  return new THREE.LatheGeometry(pts, radial);
}

/** push lathe vertices in/out as a function of angle + height */
function displaceRadial(
  g: THREE.BufferGeometry,
  f: (theta: number, y: number, d: number) => number,
) {
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = pos.getY(i);
    const d = Math.hypot(x, z);
    if (d < 1e-5) continue;
    const k = f(Math.atan2(z, x), y, d);
    pos.setX(i, x * k);
    pos.setZ(i, z * k);
  }
  g.computeVertexNormals();
  fixLatheSeam(g);
  return g;
}

/** lathe geometry duplicates the seam column; average its normals back together */
function fixLatheSeam(g: THREE.BufferGeometry) {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nor = g.attributes.normal as THREE.BufferAttribute;
  const seen = new Map<string, number[]>();
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    const list = seen.get(key);
    if (list) list.push(i);
    else seen.set(key, [i]);
  }
  const n = new THREE.Vector3();
  for (const list of seen.values()) {
    if (list.length < 2) continue;
    n.set(0, 0, 0);
    for (const i of list) n.add(new THREE.Vector3(nor.getX(i), nor.getY(i), nor.getZ(i)));
    n.normalize();
    for (const i of list) nor.setXYZ(i, n.x, n.y, n.z);
  }
}

function mesh(g: THREE.BufferGeometry, m: THREE.Material) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}

/** a piped line that hugs a surface: `surface(x,z)` returns the height */
function pipedLine(
  pts: [number, number][],
  surface: (x: number, z: number) => number,
  radius: number,
  mat: THREE.Material,
) {
  const dense: THREE.Vector3[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[i + 1];
    const steps = 14;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const x = x0 + (x1 - x0) * t;
      const z = z0 + (z1 - z0) * t;
      dense.push(new THREE.Vector3(x, surface(x, z) + radius * 0.35, z));
    }
  }
  const [lx, lz] = pts[pts.length - 1];
  dense.push(new THREE.Vector3(lx, surface(lx, lz) + radius * 0.35, lz));
  const curve = new THREE.CatmullRomCurve3(dense, false, "centripetal");
  return mesh(new THREE.TubeGeometry(curve, dense.length * 2, radius, 6, false), mat);
}

function scatter(
  group: THREE.Group,
  count: number,
  seed: number,
  make: (r: () => number) => THREE.Mesh,
  place: (r: () => number) => [number, number, number],
) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const m = make(r);
    const [x, y, z] = place(r);
    m.position.set(x, y, z);
    m.rotation.set(r() * 6.28, r() * 6.28, r() * 6.28);
    group.add(m);
  }
}

function goldFlake(r: () => number, size: number, mat: THREE.Material) {
  const s = new THREE.Shape();
  const n = 5 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const d = size * (0.45 + r() * 0.55);
    if (i === 0) s.moveTo(Math.cos(a) * d, Math.sin(a) * d);
    else s.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  const m = mesh(new THREE.ShapeGeometry(s), mat);
  m.castShadow = false;
  return m;
}

/**
 * One petal (or leaf): a curved, pointed blade running along +x.
 * Colour runs from `mid` down the centre vein to `edge` at the margins.
 */
function bladeGeometry(o: {
  length: number; width: number; cup: number; arch: number; curl: number; ruffle: number;
  mid: number; edge: number; throat: number; seed: number;
}) {
  const nu = 18, nv = 10;
  const r = rng(o.seed);
  const phase = r() * 6.28, twist = (r() - 0.5) * 0.25;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const cMid = new THREE.Color(o.mid), cEdge = new THREE.Color(o.edge), cThroat = new THREE.Color(o.throat);
  const c = new THREE.Color();
  for (let i = 0; i <= nu; i++) {
    const t = i / nu;
    // narrow claw at the base, widest a third of the way out, drawn to a point
    const w = o.width * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.85) * (1 - 0.12 * t) + 0.004;
    for (let j = 0; j <= nv; j++) {
      const sgn = (j / nv) * 2 - 1;
      const e = Math.abs(sgn);
      const x = o.length * t;
      const z = sgn * w;
      let y = o.arch * Math.sin(Math.PI * t * 0.85) - o.curl * Math.pow(t, 3); // rises, then the tip rolls back
      y += o.cup * e * e * (w / o.width) * (1 - t * 0.6); // margins lift
      y -= 0.012 * Math.exp(-e * e * 30) * (1 - t); // centre vein
      y += o.ruffle * e * e * Math.sin(t * 13 + phase + sgn * 1.5); // wavy edge
      y += twist * z * t;
      pos.push(x, y, z);
      c.copy(cMid).lerp(cEdge, Math.pow(e, 1.4) * 0.95 + t * 0.12);
      c.lerp(cThroat, Math.pow(1 - t, 5) * 0.8);
      const speck = 1 - 0.05 * r();
      col.push(c.r * speck, c.g * speck, c.b * speck);
    }
  }
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, b = a + nv + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

let petalMat: THREE.MeshStandardMaterial | null = null;
function bladeMaterial() {
  petalMat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide });
  return petalMat;
}

export type LilyTint = "pink" | "blush" | "white";
const tints: Record<LilyTint, [number, number, number]> = {
  // [deepest pink, petal tips, throat]
  pink: [0xd4587f, 0xf9dde5, 0xe6edc4],
  blush: [0xe796ad, 0xfdeef0, 0xecf0d2],
  white: [0xf3d3da, 0xfffaf6, 0xe4ecc6],
};

// The lilies are real models (public/models/lily-*.bin): three flowers cut
// from one sculpted spray. Each file is a count of vertices and triangles,
// then 16-bit positions and 16-bit triangle indices. Scaled so a flower is
// about one unit in radius, facing up, with a stub of stem underneath.
const LILY_FILES = ["lily-a", "lily-b", "lily-c"];
let lilyShapes: Promise<THREE.BufferGeometry[]> | null = null;
const lilyTinted = new Map<string, THREE.BufferGeometry>();

// Sculpted models all share one file layout; the chocolates add one byte
// per vertex saying how far it stands proud of the body (the "relief").
type Sculpt = { geometry: THREE.BufferGeometry; relief: Uint8Array | null };
const sculpts = new Map<string, Promise<Sculpt>>();

function loadSculpt(name: string) {
  let hit = sculpts.get(name);
  if (!hit) {
    hit = (async () => {
      const res = await fetch(`/models/${name}.bin`);
      if (!res.ok) throw new Error(`could not load ${name}`);
      const buf = await res.arrayBuffer();
      const [nv, nt] = new Uint32Array(buf, 0, 2);
      const packed = new Int16Array(buf, 8, nv * 3);
      const pos = new Float32Array(nv * 3);
      for (let i = 0; i < pos.length; i++) pos[i] = (packed[i] / 32767) * 2;
      const end = 8 + nv * 6 + nt * 6;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(8 + nv * 6, end)), 1));
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      const relief = buf.byteLength >= end + nv ? new Uint8Array(buf, end, nv) : null;
      return { geometry, relief };
    })();
    sculpts.set(name, hit);
  }
  return hit;
}

/** resolves once every model asked for so far has arrived (or failed) */
export function modelsLoaded() {
  return Promise.allSettled([...sculpts.values()]);
}

/** resolves once the lily models have been fetched */
export function loadLilies() {
  lilyShapes ??= Promise.all(LILY_FILES.map((name) => loadSculpt(name).then((m) => m.geometry)));
  return lilyShapes;
}

/** the same flower shape, painted for one tint */
function tintedLily(shape: THREE.BufferGeometry, variant: number, tint: LilyTint) {
  const key = `${variant}:${tint}`;
  const hit = lilyTinted.get(key);
  if (hit) return hit;
  const [deep, tip, throat] = tints[tint].map((c) => new THREE.Color(c));
  const stem = new THREE.Color(0x6f8a52);
  const pos = shape.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const r = rng(variant * 13 + 1);
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const d = Math.hypot(pos.getX(i), pos.getZ(i));
    if (d < 0.1 && y < 0.2) c.copy(stem);
    else {
      // green-white in the throat, deepest pink just outside it, paling to the tips
      const t = Math.min(1, d / 1.05);
      c.copy(deep).lerp(tip, Math.pow(Math.max(0, (t - 0.22) / 0.78), 0.9));
      c.lerp(throat, Math.pow(Math.max(0, 1 - t / 0.24), 1.5));
      c.multiplyScalar(0.9 + 0.1 * Math.min(1, y / 0.5)); // petals underneath sit a little darker
    }
    const speck = 1 - 0.04 * r();
    col[i * 3] = c.r * speck;
    col[i * 3 + 1] = c.g * speck;
    col[i * 3 + 2] = c.b * speck;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", pos);
  g.setAttribute("normal", shape.attributes.normal);
  g.setIndex(shape.index);
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  lilyTinted.set(key, g);
  return g;
}

/**
 * A rose lily, about 0.3 × `size` in radius. Returns an empty group at
 * once and fills it in when the model has loaded.
 */
export function roseLily(opts: { size?: number; tint?: LilyTint; seed?: number } = {}) {
  const g = new THREE.Group();
  const seed = opts.seed ?? 1;
  const r = rng(seed * 97 + 5);
  const variant = seed % LILY_FILES.length;
  const turn = r() * Math.PI * 2;
  const size = 0.3 * (opts.size ?? 1);
  loadLilies()
    .then((shapes) => {
      const flower = mesh(tintedLily(shapes[variant], variant, opts.tint ?? "pink"), bladeMaterial());
      // flattened a little so a flower lying on the lid does not tower over it
      flower.scale.set(size, size * 0.72, size);
      flower.rotation.y = turn;
      g.add(flower);
    })
    .catch(() => {});
  return g;
}

/** a long lily leaf, lying along +x */
export function lilyLeaf(seed: number) {
  const geo = bladeGeometry({
    length: 0.5, width: 0.07, cup: 0.02, arch: 0.03, curl: 0.03, ruffle: 0.004,
    mid: 0x5f7a4a, edge: 0x86a06a, throat: 0x6f8a52, seed,
  });
  return mesh(geo, bladeMaterial());
}

/** a roasted coffee bean, flat side (with its crease) facing up */
export function coffeeBean(seed: number) {
  const r = rng(seed);
  const geo = new THREE.SphereGeometry(1, 40, 28);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const bend = 0.16 + r() * 0.1;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    let y = p.getY(i);
    if (y > 0) {
      y *= 0.42; // the flat face
      const d = z - bend * Math.sin(x * 2.6); // the crease wanders in a shallow S
      y -= 0.34 * Math.exp(-(d * d) / 0.012) * Math.max(0, 1 - Math.pow(Math.abs(x), 4));
    }
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  fixLatheSeam(geo);
  const m = mesh(geo, coffeeMaterial());
  m.scale.set(0.15, 0.085, 0.105);
  return m;
}
let coffeeMat: THREE.MeshPhysicalMaterial | null = null;
function coffeeMaterial() {
  if (!coffeeMat) {
    const bump = noiseTexture().clone();
    bump.repeat.set(3, 3);
    bump.needsUpdate = true;
    coffeeMat = new THREE.MeshPhysicalMaterial({
      color: 0x3a2014, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4, bumpMap: bump, bumpScale: 0.5,
    });
  }
  return coffeeMat;
}

// ── chocolates cut from a sculpted tray (public/models/choc-*.bin) ──

type SculptedOpts = {
  /** half-width in the cup */
  size: number;
  body: number;
  /** colour of the raised decoration; leave out for a plain piece */
  accent?: number;
  /** where on the relief scale the accent starts and is full, 0…1 */
  band?: [number, number];
  gloss?: number;
  turn?: number;
};

let sculptedMats: Map<number, THREE.Material> | null = null;
function sculptedMaterial(gloss: number) {
  sculptedMats ??= new Map();
  let m = sculptedMats.get(gloss);
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.44 - gloss * 0.2,
      clearcoat: gloss,
      clearcoatRoughness: 0.3 - gloss * 0.14,
    });
    sculptedMats.set(gloss, m);
  }
  return m;
}

/** Returns an empty group at once and fills it in when the model has loaded. */
function sculpted(file: string, o: SculptedOpts) {
  const g = new THREE.Group();
  loadSculpt(file)
    .then(({ geometry, relief }) => {
      const n = geometry.attributes.position.count;
      const col = new Float32Array(n * 3);
      const body = new THREE.Color(o.body);
      const accent = new THREE.Color(o.accent ?? o.body);
      const [lo, hi] = o.band ?? [0.3, 0.6];
      const c = new THREE.Color();
      for (let i = 0; i < n; i++) {
        const t = relief && o.accent !== undefined ? THREE.MathUtils.smoothstep(relief[i] / 255, lo, hi) : 0;
        c.copy(body).lerp(accent, t);
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
      }
      const painted = new THREE.BufferGeometry();
      painted.setAttribute("position", geometry.attributes.position);
      painted.setAttribute("normal", geometry.attributes.normal);
      painted.setIndex(geometry.index);
      painted.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const m = mesh(painted, sculptedMaterial(o.gloss ?? 0.6));
      // tall pieces are pressed down a little so they clear the lid
      const top = (geometry.boundingBox?.max.y ?? 1) * o.size;
      m.scale.set(o.size, o.size * Math.min(1, 0.33 / top), o.size);
      m.rotation.y = o.turn ?? 0;
      g.add(m);
    })
    .catch(() => {});
  return g;
}

// ── the gift box that closes over the chocolates ──

/** proportions of the gift-box model: it is 2 long, 2 × halfX wide */
export const GIFT = { halfX: 0.751, rim: 0.314, tier: 0.547 };

/**
 * The sculpted gift box, lying along z with its base at y = 0.
 * Returns an empty group at once and fills it in when the model has loaded.
 */
export function giftBox() {
  const g = new THREE.Group();
  loadSculpt("gift-box")
    .then(({ geometry }) => {
      // the colours are painted in a picture taken from straight above
      // (gift-box.png), laid back over the model by its x and z
      const pos = geometry.attributes.position;
      const uv = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        uv[i * 2] = (pos.getX(i) / GIFT.halfX + 1) / 2;
        uv[i * 2 + 1] = (1 - pos.getZ(i)) / 2;
      }
      geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      const map = new THREE.TextureLoader().load("/models/gift-box.png", () => giftPainted?.());
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      g.add(
        mesh(
          geometry,
          new THREE.MeshPhysicalMaterial({ map, roughness: 0.6, sheen: 0.6, sheenRoughness: 0.35, sheenColor: 0xf3d6c2 }),
        ),
      );
    })
    .catch(() => {});
  return g;
}
let giftPainted: (() => void) | null = null;
/** called once the gift box's colours have arrived, so the scene can redraw */
export function onGiftPainted(f: () => void) {
  giftPainted = f;
}

// ── the paper cup every chocolate sits in ────────────────────

export function paperCup(mats: Mats) {
  const pts = [
    new THREE.Vector2(0.001, 0.004),
    new THREE.Vector2(0.33, 0.004),
    new THREE.Vector2(0.35, 0.02),
    new THREE.Vector2(0.39, 0.1),
    new THREE.Vector2(0.445, 0.2),
  ];
  const g = new THREE.LatheGeometry(pts, 120);
  displaceRadial(g, (theta, y) => {
    const t = Math.min(1, y / 0.2);
    return 1 + 0.055 * t * Math.sin(theta * 26);
  });
  const cup = mesh(g, mats.cup);
  return cup;
}

// ── builders ─────────────────────────────────────────────────

const builders: Record<ChocolateKind, (m: Mats) => THREE.Group> = {
  "dome-drizzle": (m) => {
    const g = new THREE.Group();
    const r = 0.33, h = 0.31, p = 0.8;
    g.add(mesh(domeGeometry(r, h, p), m.milk));
    const surf = (x: number, z: number) => domeY(Math.hypot(x, z), r, h, p);
    const pts: [number, number][] = [];
    const rows = 9;
    for (let i = 0; i <= rows; i++) {
      const z = -0.27 + (i / rows) * 0.54;
      const half = Math.sqrt(Math.max(0, 0.3 * 0.3 - z * z)) * 0.98;
      pts.push([i % 2 ? half : -half, z + (i % 2 ? 0.01 : -0.01)]);
    }
    const line = pipedLine(pts, surf, 0.013, m.white);
    line.rotation.y = 0.5;
    g.add(line);
    return g;
  },

  "nut-square": (m) => {
    const g = new THREE.Group();
    const b = mesh(new RoundedBoxGeometry(0.6, 0.24, 0.6, 5, 0.055), m.milk);
    b.position.y = 0.12;
    g.add(b);
    const big = new THREE.IcosahedronGeometry(1, 0);
    scatter(
      g, 22, 11,
      (r) => {
        const o = mesh(big, r() > 0.25 ? m.nut : m.nutSkin);
        const s = 0.028 + r() * 0.03;
        o.scale.set(s, s * (0.6 + r() * 0.5), s * (0.8 + r() * 0.5));
        return o;
      },
      (r) => {
        const a = r() * 6.28, d = Math.sqrt(r()) * 0.2;
        return [Math.cos(a) * d, 0.245 + r() * 0.02, Math.sin(a) * d];
      },
    );
    return g;
  },

  ridged: (m) => {
    const g = new THREE.Group();
    const geo = domeGeometry(0.33, 0.36, 0.95, 144);
    displaceRadial(geo, (theta, y) => {
      const fade = Math.min(1, (0.36 - y) / 0.08) * Math.min(1, y / 0.05);
      return 1 - 0.05 * fade * Math.pow(Math.abs(Math.sin(theta * 8)), 0.6);
    });
    g.add(mesh(geo, m.dark));
    const dot = mesh(new THREE.SphereGeometry(0.04, 16, 10), m.dark);
    dot.scale.y = 0.6;
    dot.position.y = 0.36;
    g.add(dot);
    return g;
  },

  gilded: (m) => {
    const g = new THREE.Group();
    g.add(mesh(domeGeometry(0.32, 0.38, 1, 72), m.gilded));
    return g;
  },

  "nut-dome": (m) => {
    const g = new THREE.Group();
    const r = 0.33, h = 0.3;
    g.add(mesh(domeGeometry(r, h, 0.78), m.darkGloss));
    // taper one end so it reads as an almond rather than a bean
    const ag = new THREE.SphereGeometry(1, 24, 16);
    const ap = ag.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < ap.count; i++) ap.setX(i, ap.getX(i) * (1 - 0.35 * Math.max(0, ap.getZ(i))));
    ag.computeVertexNormals();
    const almond = mesh(ag, m.almond);
    almond.scale.set(0.085, 0.05, 0.14);
    almond.position.set(0, h + 0.02, 0);
    almond.rotation.y = 0.6;
    g.add(almond);
    return g;
  },

  truffle: (m) => {
    const g = new THREE.Group();
    const geo = new THREE.IcosahedronGeometry(0.29, 5);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n =
        Math.sin(v.x * 17 + 1.3) * Math.sin(v.y * 13 + 0.4) * Math.sin(v.z * 15 + 2.1) * 0.06 +
        Math.sin(v.x * 37) * Math.sin(v.z * 41 + v.y * 29) * 0.02;
      v.multiplyScalar(1 + n);
      if (v.y < -0.2) v.y = -0.2; // sits flat
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const t = mesh(geo, m.cocoa);
    t.position.y = 0.2;
    g.add(t);
    return g;
  },

  swirl: (m) => {
    const g = new THREE.Group();
    const h = 0.36;
    const geo = domeGeometry(0.34, h, 1.25, 160);
    displaceRadial(geo, (theta, y) => {
      const t = y / h;
      return 1 + 0.1 * (1 - t * 0.5) * Math.sin(8 * (theta + t * 2.4));
    });
    g.add(mesh(geo, m.gianduja));
    return g;
  },

  "square-gold": (m) => {
    const g = new THREE.Group();
    const b = mesh(new RoundedBoxGeometry(0.58, 0.2, 0.58, 5, 0.04), m.darkGloss);
    b.position.y = 0.1;
    g.add(b);
    const r = rng(5);
    const spots: [number, number, number][] = [[-0.06, 0.05, 0.075], [0.07, -0.03, 0.06], [0.02, 0.11, 0.035], [-0.11, -0.08, 0.03], [0.13, 0.08, 0.022]];
    for (const [x, z, s] of spots) {
      const f = goldFlake(r, s, m.gold);
      f.rotation.set(-Math.PI / 2 + (r() - 0.5) * 0.25, 0, r() * 6.28);
      f.position.set(x, 0.203 + r() * 0.004, z);
      g.add(f);
    }
    return g;
  },

  flower: (m) => {
    const g = new THREE.Group();
    const base = mesh(domeGeometry(0.33, 0.17, 0.45), m.white);
    g.add(base);
    const f = roseLily({ size: 0.98, tint: "pink", seed: 4 });
    f.position.y = 0.165;
    g.add(f);
    return g;
  },

  shell: (m) => {
    const g = new THREE.Group();
    const r = 0.34, h = 0.2;
    const geo = domeGeometry(r, h, 0.85, 180);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const hingeZ = 0.36;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i);
      const z = pos.getZ(i);
      const phi = Math.atan2(x, hingeZ - z);
      const dist = Math.hypot(x, hingeZ - z);
      const top = Math.min(1, y / 0.06);
      y += 0.022 * top * Math.cos(phi * 15) * Math.min(1, dist / 0.2);
      // fan outline: narrow at the hinge, scalloped at the far edge
      x *= 0.72 + 0.34 * Math.min(1, dist / (2 * r));
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    fixLatheSeam(geo);
    g.add(mesh(geo, m.milk));
    return g;
  },

  hex: (m) => {
    const g = new THREE.Group();
    const hexShape = (r: number) => {
      const s = new THREE.Shape();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      s.closePath();
      return s;
    };
    const body = new THREE.ExtrudeGeometry(hexShape(0.31), {
      depth: 0.15, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 4,
    });
    body.rotateX(-Math.PI / 2);
    const b = mesh(body, m.blond);
    b.position.y = 0.035;
    g.add(b);
    const cell = new THREE.ExtrudeGeometry(hexShape(0.062), {
      depth: 0.008, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2,
    });
    cell.rotateX(-Math.PI / 2);
    const step = 0.155;
    const centres: [number, number][] = [[0, 0]];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      centres.push([Math.cos(a) * step, Math.sin(a) * step]);
    }
    for (const [x, z] of centres) {
      const c = mesh(cell, m.blond);
      c.position.set(x, 0.222, z);
      g.add(c);
    }
    return g;
  },

  "bar-drizzle": (m) => {
    const g = new THREE.Group();
    const hx = 0.21, hz = 0.31;
    const b = mesh(new RoundedBoxGeometry(hx * 2, 0.2, hz * 2, 5, 0.04), m.dark);
    b.position.y = 0.1;
    g.add(b);
    const ex = hx - 0.035, ez = hz - 0.035;
    const dir = new THREE.Vector2(Math.cos(0.62), Math.sin(0.62));
    const nrm = new THREE.Vector2(-dir.y, dir.x);
    for (let k = -4; k <= 4; k++) {
      const o = nrm.clone().multiplyScalar(k * 0.075);
      // clip the infinite line o + t·dir to the top face
      let t0 = -10, t1 = 10;
      for (const [p, d, e] of [[o.x, dir.x, ex], [o.y, dir.y, ez]] as const) {
        const a = (-e - p) / d, c = (e - p) / d;
        t0 = Math.max(t0, Math.min(a, c));
        t1 = Math.min(t1, Math.max(a, c));
      }
      if (t1 - t0 < 0.05) continue;
      const len = t1 - t0;
      const line = mesh(new THREE.CapsuleGeometry(0.0085, len, 3, 8), m.caramel);
      const mid = o.clone().add(dir.clone().multiplyScalar((t0 + t1) / 2));
      line.position.set(mid.x, 0.203, mid.y);
      line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dir.x, 0, dir.y));
      g.add(line);
    }
    const cube = new THREE.BoxGeometry(1, 1, 1);
    scatter(
      g, 9, 21,
      (r) => {
        const o = mesh(cube, m.salt);
        const s = 0.012 + r() * 0.012;
        o.scale.set(s, s * 0.5, s);
        return o;
      },
      (r) => [(r() - 0.5) * 0.2, 0.212, (r() - 0.5) * 0.4],
    );
    return g;
  },

  pyramid: (m) => {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(0.1, 0.42, 0.3, 4, 1).toNonIndexed();
    geo.rotateY(Math.PI / 4);
    geo.computeVertexNormals();
    const flat = m.darkGloss.clone();
    flat.color.set(0x40221a);
    flat.flatShading = true;
    const p = mesh(geo, flat);
    p.position.y = 0.15;
    g.add(p);
    const bit = new THREE.IcosahedronGeometry(1, 1);
    scatter(
      g, 16, 9,
      (r) => {
        const o = mesh(bit, m.berry);
        const s = 0.014 + r() * 0.018;
        o.scale.set(s, s * 0.7, s);
        return o;
      },
      (r) => [(r() - 0.5) * 0.15, 0.305, (r() - 0.5) * 0.15],
    );
    return g;
  },

  heart: (m) => {
    const g = new THREE.Group();
    const s = new THREE.Shape();
    s.moveTo(0, -0.27);
    s.bezierCurveTo(-0.1, -0.17, -0.3, -0.04, -0.3, 0.12);
    s.bezierCurveTo(-0.3, 0.26, -0.1, 0.31, 0, 0.16);
    s.bezierCurveTo(0.1, 0.31, 0.3, 0.26, 0.3, 0.12);
    s.bezierCurveTo(0.3, -0.04, 0.1, -0.17, 0, -0.27);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.1, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.055, bevelSegments: 10, curveSegments: 28,
    });
    geo.rotateX(-Math.PI / 2);
    const h = mesh(geo, m.rose);
    h.position.set(0, 0.09, -0.02);
    h.scale.set(0.95, 1, 0.95);
    g.add(h);
    return g;
  },

  "caramel-cup": (m) => {
    const g = new THREE.Group();
    const pts = [
      new THREE.Vector2(0.27, 0),
      new THREE.Vector2(0.3, 0.02),
      new THREE.Vector2(0.34, 0.22),
      new THREE.Vector2(0.335, 0.245),
      new THREE.Vector2(0.3, 0.25),
      new THREE.Vector2(0.27, 0.225),
      new THREE.Vector2(0.001, 0.22),
    ];
    const geo = new THREE.LatheGeometry(pts, 144);
    displaceRadial(geo, (theta, y, d) => (d > 0.29 && y < 0.23 ? 1 + 0.028 * Math.sin(theta * 22) : 1));
    g.add(mesh(geo, m.dark));
    const pool = mesh(new THREE.SphereGeometry(0.275, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2), m.caramel);
    pool.scale.y = 0.07;
    pool.position.y = 0.222;
    g.add(pool);
    const cube = new THREE.BoxGeometry(1, 1, 1);
    scatter(
      g, 6, 4,
      (r) => {
        const o = mesh(cube, m.salt);
        const s = 0.014 + r() * 0.014;
        o.scale.set(s, s * 0.45, s);
        return o;
      },
      (r) => {
        const a = r() * 6.28, d = Math.sqrt(r()) * 0.12;
        return [Math.cos(a) * d + 0.03, 0.243, Math.sin(a) * d - 0.02];
      },
    );
    return g;
  },

  pearl: (m) => {
    const g = new THREE.Group();
    const r = 0.32, h = 0.35, p = 0.95;
    g.add(mesh(domeGeometry(r, h, p), m.white));
    const cap = mesh(new THREE.SphereGeometry(0.035, 16, 12), m.gold);
    cap.position.y = h + 0.01;
    g.add(cap);
    const bead = new THREE.SphereGeometry(0.012, 8, 6);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const b = mesh(bead, m.gold);
      const d = 0.075;
      b.position.set(Math.cos(a) * d, domeY(d, r, h, p) + 0.008, Math.sin(a) * d);
      g.add(b);
    }
    const rr = rng(31);
    for (let i = 0; i < 16; i++) {
      const a = 0.4 + rr() * 1.9;
      const d = 0.13 + rr() * 0.15;
      const f = goldFlake(rr, 0.008 + rr() * 0.012, m.gold);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      f.position.set(x, domeY(d, r, h, p) + 0.004, z);
      f.lookAt(x * 3, f.position.y + 0.6 - d, z * 3);
      g.add(f);
    }
    return g;
  },
  "white-drizzle": (m) => {
    const g = new THREE.Group();
    const r = 0.33, h = 0.3, p = 0.8;
    g.add(mesh(domeGeometry(r, h, p), m.white));
    const surf = (x: number, z: number) => domeY(Math.hypot(x, z), r, h, p);
    for (let k = -3; k <= 3; k++) {
      const z = k * 0.075;
      const half = Math.sqrt(Math.max(0, 0.3 * 0.3 - z * z));
      g.add(pipedLine([[-half, z - 0.02], [half, z + 0.02]], surf, 0.011, m.dark));
    }
    g.rotation.y = -0.7;
    return g;
  },

  "coffee-dome": (m) => {
    const g = new THREE.Group();
    const h = 0.29;
    g.add(mesh(domeGeometry(0.33, h, 0.72), m.milk));
    const bean = coffeeBean(12);
    bean.scale.multiplyScalar(0.72);
    bean.position.y = h + 0.012;
    bean.rotation.y = 0.5;
    g.add(bean);
    return g;
  },

  "ruby-swirl": (m) => {
    const g = new THREE.Group();
    const h = 0.33;
    const geo = domeGeometry(0.33, h, 1.15, 160);
    displaceRadial(geo, (theta, y) => {
      const t = y / h;
      return 1 + 0.085 * (1 - t * 0.5) * Math.sin(6 * (theta - t * 2.8));
    });
    g.add(mesh(geo, m.rose));
    return g;
  },

  "dark-heart": (m) => {
    const g = builders.heart(m);
    (g.children[0] as THREE.Mesh).material = m.darkGloss;
    const r = rng(17);
    for (let i = 0; i < 5; i++) {
      const f = goldFlake(r, 0.018 + r() * 0.03, m.gold);
      f.rotation.set(-Math.PI / 2 + (r() - 0.5) * 0.2, 0, r() * 6.28);
      f.position.set(-0.1 + r() * 0.14, 0.283 + i * 0.001, -0.14 + r() * 0.12);
      g.add(f);
    }
    return g;
  },

  "sculpted-swirl": () => sculpted("choc-swirl", { size: 0.345, body: palette.milk, gloss: 0.7 }),
  "berry-dome": () =>
    sculpted("choc-berry-dome", { size: 0.34, body: palette.dark, accent: palette.white, band: [0.25, 0.55], gloss: 0.7 }),
  "lily-square": () =>
    sculpted("choc-ribbon-square", { size: 0.275, body: palette.milk, accent: palette.blond, band: [0.3, 0.7] }),
  "pearl-square": () =>
    sculpted("choc-pearl-square", { size: 0.275, body: palette.dark, accent: palette.white, band: [0.3, 0.55], gloss: 0.8 }),
  blossom: () =>
    sculpted("choc-blossom", { size: 0.35, body: palette.gianduja, accent: palette.blush, band: [0.1, 0.5], gloss: 0.4 }),
  rosette: () =>
    sculpted("choc-rosette", { size: 0.34, body: palette.white, accent: palette.caramel, band: [0.35, 0.75], gloss: 0.5 }),
};

export function buildChocolate(kind: ChocolateKind, mats: Mats) {
  return (builders[kind] ?? builders["dome-drizzle"])(mats);
}
