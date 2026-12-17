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
    sugar: new THREE.MeshStandardMaterial({ color: palette.blush, roughness: 0.7 }),
    sugarDeep: new THREE.MeshStandardMaterial({ color: 0xdba9a6, roughness: 0.7 }),
    sugarCream: new THREE.MeshStandardMaterial({ color: 0xf3e4d3, roughness: 0.7 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x9aa388, roughness: 0.8 }),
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

/** a layered sugar flower, like the ones on the lid */
export function sugarFlower(
  mats: Mats,
  opts: { size?: number; outer?: THREE.Material; inner?: THREE.Material; seed?: number } = {},
) {
  const size = opts.size ?? 1;
  const g = new THREE.Group();
  const petal = new THREE.SphereGeometry(1, 20, 12);
  const ring = (count: number, dist: number, len: number, wid: number, lift: number, tilt: number, mat: THREE.Material, off: number) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + off;
      const holder = new THREE.Group();
      holder.rotation.y = -a;
      const p = mesh(petal, mat);
      p.scale.set(len, 0.022, wid);
      p.position.set(dist, lift, 0);
      p.rotation.z = tilt;
      holder.add(p);
      g.add(holder);
    }
  };
  ring(8, 0.19, 0.13, 0.085, 0.03, 0.22, opts.outer ?? mats.sugar, 0);
  ring(6, 0.115, 0.1, 0.07, 0.065, 0.5, opts.inner ?? mats.sugarDeep, 0.4);
  ring(5, 0.06, 0.06, 0.045, 0.09, 0.9, opts.inner ?? mats.sugarDeep, 0.9);
  const bead = new THREE.SphereGeometry(0.018, 10, 8);
  const r = rng(opts.seed ?? 3);
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.28;
    const d = i === 0 ? 0 : 0.03 * Math.sqrt(r()) + 0.008;
    const b = mesh(bead, mats.gold);
    b.position.set(Math.cos(a) * d, 0.115, Math.sin(a) * d);
    g.add(b);
  }
  g.scale.setScalar(size);
  return g;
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
    const geo = new THREE.IcosahedronGeometry(0.31, 5);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n =
        Math.sin(v.x * 17 + 1.3) * Math.sin(v.y * 13 + 0.4) * Math.sin(v.z * 15 + 2.1) * 0.06 +
        Math.sin(v.x * 37) * Math.sin(v.z * 41 + v.y * 29) * 0.02;
      v.multiplyScalar(1 + n);
      if (v.y < -0.22) v.y = -0.22; // sits flat
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const t = mesh(geo, m.cocoa);
    t.position.y = 0.22;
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
    const f = sugarFlower(m, { size: 1.02 });
    f.position.y = 0.16;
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
};

export function buildChocolate(kind: ChocolateKind, mats: Mats) {
  return (builders[kind] ?? builders["dome-drizzle"])(mats);
}
