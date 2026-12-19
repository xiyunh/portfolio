// The 3D scene: a chocolate box on a table, seen from directly above.
// Pure three.js — the React shell (ChocolateBox.tsx) drives it through the
// small controller returned by createBoxScene().

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ChocolateKind } from "@/lib/chocolates";
import { buildChocolate, coffeeBean, lilyLeaf, makeMaterials, modelsLoaded, noiseTexture, paperCup, roseLily } from "./confections";

export type CellRect = { x: number; y: number; w: number; h: number };

export type BoxScene = {
  resize: () => void;
  /** screen rectangle of every compartment, in CSS px relative to the canvas */
  layout: () => CellRect[];
  /** rest → 0, hover → 1, pressed → 2 */
  setPress: (index: number, level: 0 | 1 | 2) => void;
  /** pointer position inside a compartment, −1…1, makes the chocolate lean */
  setLean: (index: number, nx: number, ny: number) => void;
  openLid: (instant?: boolean) => void;
  dispose: () => void;
};

type Options = {
  canvas: HTMLCanvasElement;
  kinds: ChocolateKind[];
  columns: number;
  /** CSS font-family used for the gift card on the lid */
  serif: string;
  /** the card on the lid: a heading, plus optional lines of text and a signature */
  card: { heading: string; text: string[]; signature: string };
  onLayout: () => void;
};

const WALL = 0.11;
const WALL_H = 0.64;
const DIVIDER_H = 0.3;
const FLOOR_Y = 0.085;
const FOV = 22;
const DEPTH = [0, 0.05, 0.125]; // how far a chocolate sinks: rest / hover / press

type Piece = {
  body: THREE.Group;
  cup: THREE.Mesh;
  contact: THREE.Mesh;
  depth: number;
  vel: number;
  target: number;
  lean: THREE.Vector2;
  leanTarget: THREE.Vector2;
};

function linenTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    const v = 110 + Math.random() * 40;
    ctx.strokeStyle = `rgba(${v},${v},${v},0.5)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const x = Math.random() * 512, y = Math.random() * 512;
    const len = 20 + Math.random() * 60;
    if (i % 2) { ctx.moveTo(x, y); ctx.lineTo(x + len, y + (Math.random() - 0.5) * 2); }
    else { ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 2, y + len); }
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(14, 14);
  return t;
}

function contactTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 20, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.85)");
  g.addColorStop(0.6, "rgba(0,0,0,0.45)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/** woven silk: a soft band of light down the length, darker selvedges, fine threads */
function silkTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  for (let y = 0; y < 128; y++) {
    const v = y / 127;
    const glow = Math.exp(-Math.pow((v - 0.36) / 0.2, 2));
    const second = 0.35 * Math.exp(-Math.pow((v - 0.8) / 0.09, 2));
    const edge = Math.pow(Math.abs(v * 2 - 1), 6);
    const b = Math.round(255 * Math.min(1, 0.56 + 0.44 * glow + 0.2 * second - 0.22 * edge));
    ctx.fillStyle = `rgb(${b},${b},${b})`;
    ctx.fillRect(0, y, 512, 1);
  }
  // threads, and slow changes of tone along the length; both wrap cleanly
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.03)";
    ctx.fillRect(0, Math.random() * 128, 512, 0.6 + Math.random());
  }
  for (let x = 0; x < 512; x++) {
    const a = 0.025 * Math.sin((x / 512) * Math.PI * 2 * 3) + 0.018 * Math.sin((x / 512) * Math.PI * 2 * 7 + 1);
    ctx.fillStyle = a > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${-a})`;
    ctx.fillRect(x, 0, 1, 128);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/**
 * A strip of ribbon as a surface: `at(t, v)` gives the point at distance
 * t (0…1) along it and v (−1…1) across it. The weave runs along t.
 */
function ribbonStrip(nu: number, nv: number, repeat: number, at: (t: number, v: number) => [number, number, number]) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const t = i / nu, v = (j / nv) * 2 - 1;
      pos.push(...at(t, v));
      uv.push(t * repeat, j / nv);
    }
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, b = a + nv + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function cardTexture(serif: string, card: Options["card"]) {
  const c = document.createElement("canvas");
  c.width = 900;
  c.height = 600;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fbf6ec";
  ctx.fillRect(0, 0, 900, 600);
  ctx.strokeStyle = "#c2a063";
  ctx.lineWidth = 5;
  ctx.strokeRect(34, 34, 832, 532);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, 804, 504);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = card.text.length + (card.signature ? 1 : 0);
  const top = lines === 0 ? 300 : card.text.length > 1 ? 170 : 195;
  ctx.fillStyle = "#2f1a10";
  ctx.font = `italic 600 ${lines === 0 ? 104 : 84}px ${serif}, Georgia, serif`;
  ctx.fillText(card.heading, 450, top);
  if (lines > 0) {
    ctx.fillStyle = "#c2a063";
    ctx.fillRect(400, top + 68, 100, 2);
    ctx.fillStyle = "#3f271a";
    ctx.font = `500 44px ${serif}, Georgia, serif`;
    card.text.forEach((line, i) => ctx.fillText(line, 450, top + 135 + i * 56));
    ctx.fillStyle = "#5e4030";
    ctx.font = `600 30px ${serif}, Georgia, serif`;
    ctx.fillText(card.signature.toUpperCase().split("").join("\u200a\u200a"), 450, 478);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function createBoxScene(opts: Options): BoxScene {
  const { canvas, kinds, columns } = opts;
  const rows = Math.max(1, Math.ceil(kinds.length / columns));
  const W = columns;
  const D = rows;
  const outerW = W + WALL * 2;
  const outerD = D + WALL * 2;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const TABLE = 0xdfcdc2;
  scene.background = new THREE.Color(TABLE);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.3;

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 80);
  camera.up.set(0, 0, -1);

  // key light from the top-left, like a window just out of frame
  const key = new THREE.DirectionalLight(0xfff1e0, 2.25);
  key.position.set(-4.2, 11, -4.6);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  const sc = key.shadow.camera;
  sc.left = -6; sc.right = 11; sc.top = 6.5; sc.bottom = -6.5; sc.near = 1; sc.far = 30;
  key.shadow.radius = 5;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.018;
  scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight(0xfff4ea, 0xcbb3a4, 0.5));
  const fill = new THREE.DirectionalLight(0xffe2d2, 0.2);
  fill.position.set(5, 6, 5);
  scene.add(fill);

  const mats = makeMaterials();
  const disposables: { dispose: () => void }[] = [];
  const paperBump = noiseTexture().clone();
  paperBump.repeat.set(10, 10);
  paperBump.needsUpdate = true;

  const cream = new THREE.MeshStandardMaterial({ color: 0xf1e6d4, roughness: 0.9, bumpMap: paperBump, bumpScale: 0.5 });
  const creamLid = new THREE.MeshStandardMaterial({ color: 0xefe2cf, roughness: 0.88, bumpMap: paperBump, bumpScale: 0.6 });
  const liner = new THREE.MeshStandardMaterial({ color: 0xeadfcd, roughness: 0.95, bumpMap: paperBump, bumpScale: 0.4 });
  const cocoaBoard = new THREE.MeshStandardMaterial({ color: 0x5b3626, roughness: 0.8, bumpMap: paperBump, bumpScale: 0.4 });
  const foil = new THREE.MeshStandardMaterial({ color: 0xcfa962, metalness: 1, roughness: 0.32 });
  const silkTex = silkTexture();
  disposables.push(silkTex);
  const satin = new THREE.MeshPhysicalMaterial({
    color: 0x8d4f39, map: silkTex, bumpMap: silkTex, bumpScale: 0.05, roughness: 0.34,
    sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color(0xe6ab92), side: THREE.DoubleSide,
  });

  const add = <T extends THREE.Object3D>(o: T, parent: THREE.Object3D = scene, shadow = true) => {
    o.traverse((n) => {
      if ((n as THREE.Mesh).isMesh && shadow) { n.castShadow = true; n.receiveShadow = true; }
    });
    parent.add(o);
    return o;
  };
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    return add(o, parent);
  };

  // ── table ──
  const linen = linenTexture();
  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({ color: TABLE, roughness: 0.96, bumpMap: linen, bumpScale: 0.35 }),
  );
  table.rotation.x = -Math.PI / 2;
  table.receiveShadow = true;
  scene.add(table);

  // ── the box ──
  const base = new THREE.Mesh(new RoundedBoxGeometry(outerW + 0.26, 0.07, outerD + 0.26, 3, 0.03), cocoaBoard);
  base.position.y = 0.035;
  add(base);
  box(W, 0.02, D, liner, 0, FLOOR_Y - 0.01, 0);
  const wallY = WALL_H / 2;
  box(outerW, WALL_H, WALL, cream, 0, wallY, -(D + WALL) / 2);
  box(outerW, WALL_H, WALL, cream, 0, wallY, (D + WALL) / 2);
  box(WALL, WALL_H, D, cream, -(W + WALL) / 2, wallY, 0);
  box(WALL, WALL_H, D, cream, (W + WALL) / 2, wallY, 0);
  // gold foil line along the rim
  const fy = WALL_H + 0.002, fw = 0.022, inset = WALL / 2;
  box(W + inset * 2 + fw, 0.004, fw, foil, 0, fy, -(D / 2 + inset));
  box(W + inset * 2 + fw, 0.004, fw, foil, 0, fy, D / 2 + inset);
  box(fw, 0.004, D + inset * 2, foil, -(W / 2 + inset), fy, 0);
  box(fw, 0.004, D + inset * 2, foil, W / 2 + inset, fy, 0);
  // dividers
  for (let c = 1; c < columns; c++) box(0.03, DIVIDER_H, D, cream, -W / 2 + c, FLOOR_Y + DIVIDER_H / 2, 0);
  for (let r = 1; r < rows; r++) box(W, DIVIDER_H, 0.03, cream, 0, FLOOR_Y + DIVIDER_H / 2, -D / 2 + r);

  // ── cups + chocolates ──
  const contactTex = contactTexture();
  const contactGeo = new THREE.PlaneGeometry(0.95, 0.95);
  const pieces: (Piece | null)[] = [];
  const cellCentre = (i: number) => {
    const c = i % columns, r = Math.floor(i / columns);
    return new THREE.Vector3(-W / 2 + c + 0.5, FLOOR_Y, -D / 2 + r + 0.5);
  };
  const cupProto = paperCup(mats);
  for (let i = 0; i < columns * rows; i++) {
    const at = cellCentre(i);
    const cup = cupProto.clone();
    cup.position.copy(at);
    cup.rotation.y = i * 1.7;
    add(cup);
    if (i >= kinds.length) { pieces.push(null); continue; }
    const contact = new THREE.Mesh(
      contactGeo,
      new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    contact.rotation.x = -Math.PI / 2;
    contact.position.set(at.x, FLOOR_Y + 0.012, at.z);
    scene.add(contact);
    const body = new THREE.Group();
    const model = buildChocolate(kinds[i], mats);
    model.scale.setScalar(1.1);
    body.add(model);
    body.position.set(at.x, FLOOR_Y + 0.012, at.z);
    add(body);
    pieces.push({
      body, cup, contact, depth: 0, vel: 0, target: 0,
      lean: new THREE.Vector2(), leanTarget: new THREE.Vector2(),
    });
  }

  // ── on the table: spilled coffee beans and a lily ──
  {
    const edge = -outerW / 2;
    // [distance left of the box, z, turn, flat side up?]
    const beans: [number, number, number, boolean][] = [
      [0.62, -1.15, 0.4, true], [0.95, -0.72, 2.1, true], [1.5, -1.3, 1.2, false], [0.55, 0.2, 2.8, true],
      [1.85, -0.35, 0.9, true], [0.7, 1.35, 4.4, true], [1.2, 1.0, 5.3, false], [2.3, 0.75, 3.6, true],
      [1.75, 1.6, 0.2, true], [2.6, -1.0, 1.7, true], [1.05, 1.75, 2.5, true],
    ];
    beans.forEach(([dx, z, rot, flatUp], i) => {
      const b = coffeeBean(i + 40);
      b.position.set(edge - dx, flatUp ? 0.045 : 0.04, z);
      b.rotation.set(flatUp ? 0 : Math.PI, rot, flatUp ? 0.06 : 0);
      add(b);
    });
    const bloom = roseLily({ size: 1.55, tint: "pink", seed: 8 });
    bloom.position.set(edge - 1.55, 0, 0.2);
    add(bloom);
    for (const [rot, s] of [[2.5, 1.5], [3.9, 1.25]] as const) {
      const leaf = lilyLeaf(rot * 10);
      leaf.scale.setScalar(s);
      leaf.position.set(edge - 1.55, 0.01, 0.2);
      leaf.rotation.y = rot;
      add(leaf);
    }
  }

  // ── lid ──
  const lid = new THREE.Group();
  const lidW = outerW + 0.1, lidD = outerD + 0.1, lidH = 0.3;
  const LID_CLOSED_Y = WALL_H - lidH + 0.06;
  {
    const shell = new THREE.Mesh(new RoundedBoxGeometry(lidW, lidH, lidD, 3, 0.025), creamLid);
    shell.position.y = lidH / 2;
    add(shell, lid);
    // foil border printed on the lid
    const by = lidH + 0.002, bi = 0.2;
    box(lidW - bi * 2, 0.003, 0.014, foil, 0, by, -lidD / 2 + bi, lid);
    box(lidW - bi * 2, 0.003, 0.014, foil, 0, by, lidD / 2 - bi, lid);
    box(0.014, 0.003, lidD - bi * 2, foil, -lidW / 2 + bi, by, 0, lid);
    box(0.014, 0.003, lidD - bi * 2, foil, lidW / 2 - bi, by, 0, lid);
    // silk ribbon, wrapped both ways and tied off-centre
    const rx = lidW * 0.2, rz = -lidD * 0.18, rw = 0.34;
    box(rw, lidH + 0.008, lidD + 0.012, satin, rx, lidH / 2, 0, lid);
    box(lidW + 0.012, lidH + 0.008, rw, satin, 0, lidH / 2, rz, lid);
    // the bands lie over the lid with a soft crown and the odd ripple
    const band = (len: number, phase: number) =>
      ribbonStrip(96, 10, len / 1.6, (t, v) => {
        const x = (t - 0.5) * len;
        const ripple = 0.006 * Math.sin(x * 4.3 + phase) + 0.004 * Math.sin(x * 9.1 + phase * 2);
        return [x, 0.012 * (1 - v * v) + ripple * (0.4 + 0.6 * v * v), (v * rw) / 2];
      });
    const across = new THREE.Mesh(band(lidW + 0.012, 0.7), satin);
    across.position.set(0, lidH + 0.006, rz);
    add(across, lid);
    const along = new THREE.Mesh(band(lidD + 0.012, 2.9), satin);
    along.rotation.y = Math.PI / 2;
    along.position.set(rx, lidH + 0.01, 0);
    add(along, lid);

    const bow = new THREE.Group();
    // a loop of ribbon: out over the top, round, and back underneath, the two
    // passes sheared apart so the fold shows from above; gathered at the knot
    const loopGeo = ribbonStrip(72, 12, 1.4, (t, v) => {
      const th = t * Math.PI * 2;
      const near = Math.min(t, 1 - t) * 2; // 0 at the knot, 1 at the far end
      const rise = Math.sin(th);
      const half = 0.05 + 0.1 * Math.pow(Math.sin(th / 2), 0.7);
      const pleat = 0.022 * Math.cos(v * Math.PI * 2.5) * Math.exp(-near * 5);
      const puff = 0.045 * (1 - v * v) * near;
      const ripple = 0.014 * Math.sin(th * 3 + v * 2.4) * near;
      const droop = 0.03 * near * near * v; // the outer edge hangs a little lower
      return [0.5 * (1 - Math.cos(th)) * 1.08, 0.11 + rise * 0.1 + pleat + puff + ripple - droop, rise * 0.22 + v * half * (1 + 0.12 * Math.sin(th * 2))];
    });
    // a tail: gathered at the knot, then let go. It wanders in a slow S
    // across the lid, rolls a little on its own length so the silk catches
    // the light on one edge and then the other, lifts in soft waves, and
    // ends in a swallowtail
    const tailGeo = (o: { len: number; wid: number; sway: number; roll: number; phase: number }) => {
      const centre = (t: number): [number, number] => [
        o.sway * (Math.sin(t * Math.PI * 1.7 + o.phase) - Math.sin(o.phase)) * (0.25 + 0.75 * t),
        o.len * t,
      ];
      return ribbonStrip(110, 12, o.len * 0.8, (t, v) => {
        const [cx, cz] = centre(t);
        const [ax, az] = centre(Math.min(1, t + 0.01));
        const [bx, bz] = centre(Math.max(0, t - 0.01));
        const m = Math.hypot(ax - bx, az - bz) || 1;
        // across the ribbon, level with the lid
        const nx = (az - bz) / m, nz = -(ax - bx) / m;
        const free = Math.min(1, t * 3); // held flat by the knot, loose after it
        const half = o.wid * (0.32 + 0.68 * Math.min(1, t * 2.8));
        const roll = o.roll * Math.sin(t * Math.PI * 2.3 + o.phase * 1.7) * free;
        const lift = 0.05 * Math.sin(t * Math.PI * 3.1 + o.phase) ** 2 * free * (1 - 0.5 * t);
        const gather = 0.02 * Math.cos(v * Math.PI * 2.5) * Math.exp(-t * 7) + 0.05 * Math.exp(-t * 10);
        const flutter = 0.012 * Math.sin(t * 21 + v * 2.2 + o.phase) * free * t;
        const notch = 0.16 * (1 - Math.abs(v)) * Math.pow(t, 9) * o.len;
        const w = v * half * Math.cos(roll);
        return [
          cx + nx * w,
          0.014 + Math.abs(Math.sin(roll)) * half + v * half * Math.sin(roll) + lift + gather + flutter,
          cz + nz * w - notch,
        ];
      });
    };
    for (const side of [-1, 1]) {
      const l = new THREE.Mesh(loopGeo, satin);
      l.scale.set(side, 1, side); // the left loop is the right one turned round
      l.rotation.y = side * -0.22;
      l.position.set(side * 0.05, 0, -0.02);
      bow.add(l);
    }
    // two long tails, and two narrower streamers that trail further
    const tails: [Parameters<typeof tailGeo>[0], number, number][] = [
      [{ len: 1.75, wid: 0.15, sway: 0.2, roll: 0.75, phase: 0.4 }, 0.5, 0.014],
      [{ len: 1.55, wid: 0.15, sway: -0.24, roll: 0.85, phase: 1.9 }, -0.42, 0],
      [{ len: 2.2, wid: 0.085, sway: -0.3, roll: 1.05, phase: 3.1 }, 0.12, 0.022],
      [{ len: 1.25, wid: 0.085, sway: 0.26, roll: 1.0, phase: 4.6 }, -0.95, 0.008],
    ];
    for (const [shape, turn, y] of tails) {
      const t = new THREE.Mesh(tailGeo(shape), satin);
      t.position.set(Math.sin(turn) * 0.04, y, 0.03);
      t.rotation.y = turn;
      bow.add(t);
    }
    // the knot: a short turn of ribbon pulled tight over the middle
    const knot = new THREE.Mesh(
      ribbonStrip(24, 10, 0.3, (t, v) => {
        const a = (t - 0.5) * Math.PI * 1.25;
        const r = 0.1 + 0.012 * Math.cos(v * Math.PI * 3);
        return [v * 0.085 * (1 + 0.15 * Math.cos(a)), 0.07 + r * Math.cos(a), r * 1.35 * Math.sin(a)];
      }),
      satin,
    );
    bow.add(knot);
    bow.position.set(rx, lidH, rz);
    bow.rotation.y = 0.18;
    add(bow, lid);
    // gift card
    const cw = Math.min(2.3, lidW * 0.5), ch = cw * (2 / 3);
    const tex = cardTexture(opts.serif, opts.card);
    disposables.push(tex);
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(cw, 0.012, ch),
      [cream, cream, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), cream, cream, cream],
    );
    card.position.set(-lidW * 0.2, lidH + 0.012, lidD * 0.15);
    card.rotation.y = -0.06;
    add(card, lid);
    // rose lilies tucked into two corners
    const clusters: [number, number, number, "pink" | "blush" | "white"][] = [
      [-lidW * 0.36, -lidD * 0.34, 1.85, "pink"],
      [-lidW * 0.21, -lidD * 0.37, 1.3, "white"],
      [-lidW * 0.39, -lidD * 0.19, 1.15, "blush"],
      [lidW * 0.38, lidD * 0.36, 1.6, "blush"],
      [lidW * 0.25, lidD * 0.39, 1.1, "pink"],
    ];
    clusters.forEach(([x, z, s, tint], i) => {
      const f = roseLily({ size: s, tint, seed: i + 2 });
      f.position.set(x, lidH, z);
      add(f, lid);
    });
    const leaves: [number, number, number, number][] = [
      [-lidW * 0.3, -lidD * 0.3, 2.2, 1.5], [-lidW * 0.36, -lidD * 0.34, 5.6, 1.3], [-lidW * 0.21, -lidD * 0.37, 3.3, 1.2],
      [lidW * 0.38, lidD * 0.36, 5.9, 1.4], [lidW * 0.3, lidD * 0.38, 0.5, 1.2], [lidW * 0.38, lidD * 0.36, 4.5, 1.1],
    ];
    leaves.forEach(([x, z, rot, s], i) => {
      const l = lilyLeaf(i + 60);
      l.scale.setScalar(s);
      l.position.set(x, lidH + 0.004 + i * 0.002, z);
      l.rotation.y = rot;
      add(l, lid);
    });
  }
  lid.position.y = LID_CLOSED_Y;
  scene.add(lid);

  // ── camera fit + projection ──
  let cssW = 1, cssH = 1, halfVisW = 5;
  const fit = () => {
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const aspect = cssW / cssH;
    const needV = (outerD / 2 + 0.2) / 0.8;
    const needH = (outerW / 2 + 0.2) / (aspect > 1 ? 0.92 : 0.94) / aspect;
    const half = Math.max(needV, needH);
    const dist = half / tan;
    halfVisW = half * aspect;
    camera.aspect = aspect;
    camera.position.set(0, dist + WALL_H, 0);
    camera.lookAt(0, 0, 0);
    camera.near = Math.max(0.5, dist - 12);
    camera.far = dist + 10;
    camera.updateProjectionMatrix();
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    cssW = Math.max(1, rect.width);
    cssH = Math.max(1, rect.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(cssW, cssH, false);
    fit();
    placeLid();
    invalidate();
    opts.onLayout();
  };

  const v = new THREE.Vector3();
  const toScreen = (x: number, y: number, z: number) => {
    v.set(x, y, z).project(camera);
    return [(v.x * 0.5 + 0.5) * cssW, (-v.y * 0.5 + 0.5) * cssH];
  };
  const layout = () => {
    const out: CellRect[] = [];
    for (let i = 0; i < kinds.length; i++) {
      const c = cellCentre(i);
      const [x0, y0] = toScreen(c.x - 0.47, 0.3, c.z - 0.47);
      const [x1, y1] = toScreen(c.x + 0.47, 0.3, c.z + 0.47);
      out.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    }
    return out;
  };

  // ── lid animation ──
  let lidT = 0; // 0 closed → 1 resting beside the box
  let lidGoal = 0;
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
  function placeLid() {
    // rests to the right of the box; with no room there it leaves the frame
    const beside = outerW / 2 + lidW / 2 + 0.5;
    const restX = halfVisW > beside - lidW * 0.15 ? beside : halfVisW + lidW / 2 + 0.8;
    const lift = Math.sin(clamp01(lidT / 0.9) * Math.PI);
    const slide = ease(clamp01((lidT - 0.22) / 0.78));
    const settle = ease(clamp01((lidT - 0.55) / 0.45));
    lid.position.set(restX * slide, LID_CLOSED_Y * (1 - settle) + lift * 1.7, 0.35 * slide);
    lid.rotation.set(-0.1 * lift, -0.16 * slide, 0.14 * lift);
  }

  // ── render loop (only runs while something is moving) ──
  let raf = 0;
  let last = 0;
  let disposed = false;
  const STIFF = 520, DAMP = 24;
  const frame = (now: number) => {
    raf = 0;
    if (disposed) return;
    const real = last ? (now - last) / 1000 : 0.016;
    const dt = Math.min(0.033, real);
    last = now;
    let moving = false;

    if (lidT !== lidGoal) {
      lidT = Math.min(lidGoal, lidT + Math.min(0.1, real) / 1.7);
      placeLid();
      moving = true;
    }

    for (const p of pieces) {
      if (!p) continue;
      const goal = DEPTH[p.target];
      const steps = 2;
      for (let s = 0; s < steps; s++) {
        const h = dt / steps;
        p.vel += (-STIFF * (p.depth - goal) - DAMP * p.vel) * h;
        p.depth += p.vel * h;
      }
      p.lean.lerp(p.leanTarget, 1 - Math.exp(-dt * 14));
      const settled =
        Math.abs(p.depth - goal) < 0.0004 && Math.abs(p.vel) < 0.002 && p.lean.distanceToSquared(p.leanTarget) < 1e-5;
      if (settled) { p.depth = goal; p.vel = 0; p.lean.copy(p.leanTarget); }
      else moving = true;

      const d = p.depth;
      p.body.position.y = FLOOR_Y + 0.012 - d * 0.55;
      p.body.scale.set(1 - d * 0.6, 1 - d * 1.5, 1 - d * 0.6);
      p.body.rotation.set(p.lean.y * 0.11, 0, -p.lean.x * 0.11);
      // the paper cup gives a little and the shadow underneath tightens
      p.cup.scale.set(1 + d * 0.5, 1 - d * 2.2, 1 + d * 0.5);
      p.contact.scale.setScalar(1 - d * 0.9);
      (p.contact.material as THREE.MeshBasicMaterial).opacity = 0.55 + d * 4;
    }

    renderer.render(scene, camera);
    if (moving) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  function invalidate() {
    if (!raf && !disposed) raf = requestAnimationFrame(frame);
  }

  resize();
  // the lily models arrive a moment later; draw again once they are in
  modelsLoaded().then(invalidate);

  return {
    resize,
    layout,
    setPress(i, level) {
      const p = pieces[i];
      if (!p || p.target === level) return;
      p.target = level;
      if (level === 0) p.leanTarget.set(0, 0);
      invalidate();
    },
    setLean(i, nx, ny) {
      const p = pieces[i];
      if (!p || reduced) return;
      p.leanTarget.set(nx, ny);
      invalidate();
    },
    openLid(instant) {
      lidGoal = 1;
      if (instant || reduced) { lidT = 1; placeLid(); }
      invalidate();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        for (const mat of Array.isArray(m.material) ? m.material : [m.material]) mat.dispose();
      });
      for (const d of disposables) d.dispose();
      linen.dispose();
      contactTex.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
