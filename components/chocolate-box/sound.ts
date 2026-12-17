// Small synthesized sounds for the chocolate box — no audio files.
// Nothing plays until the visitor has interacted with the page, and
// everything is skipped while muted.

type Ctx = AudioContext;

let ctx: Ctx | null = null;
let noise: AudioBuffer | null = null;
let muted = false;
let lastHover = 0;

const KEY = "chocolate-box-muted";

export function loadMuted() {
  try {
    muted = localStorage.getItem(KEY) === "1";
  } catch {}
  return muted;
}

export function setMuted(v: boolean) {
  muted = v;
  try {
    localStorage.setItem(KEY, v ? "1" : "0");
  } catch {}
  if (v) ctx?.suspend();
}

/** call from a real user gesture (pointerdown / keydown) */
export function unlock() {
  if (muted) return;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
}

function ready(): Ctx | null {
  return !muted && ctx && ctx.state === "running" ? ctx : null;
}

function burst(c: Ctx, o: { at?: number; dur: number; freq: number; q: number; gain: number; type?: BiquadFilterType; sweep?: number }) {
  const t = c.currentTime + (o.at ?? 0);
  const src = c.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  src.loopStart = Math.random() * 0.5;
  const f = c.createBiquadFilter();
  f.type = o.type ?? "bandpass";
  f.frequency.setValueAtTime(o.freq, t);
  if (o.sweep) f.frequency.exponentialRampToValueAtTime(o.sweep, t + o.dur);
  f.Q.value = o.q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t, Math.random());
  src.stop(t + o.dur + 0.02);
}

function thump(c: Ctx, o: { at?: number; from: number; to: number; dur: number; gain: number }) {
  const t = c.currentTime + (o.at ?? 0);
  const osc = c.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(o.from, t);
  osc.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + o.dur + 0.02);
}

/** a paper cup brushing against its neighbour — very quiet, rate-limited */
export function playHover() {
  const c = ready();
  if (!c) return;
  const now = performance.now();
  if (now - lastHover < 140) return;
  lastHover = now;
  burst(c, { dur: 0.055, freq: 2600 + Math.random() * 1400, q: 1.4, gain: 0.022 });
}

/** a fingertip pressing a chocolate into its cup */
export function playPress() {
  const c = ready();
  if (!c) return;
  thump(c, { from: 190, to: 70, dur: 0.14, gain: 0.22 });
  burst(c, { dur: 0.09, freq: 1500, q: 0.9, gain: 0.05 });
  burst(c, { at: 0.07, dur: 0.07, freq: 4200, q: 2, gain: 0.018 });
}

/** the lid lifting off: card sliding against card, then set down */
export function playLid() {
  const c = ready();
  if (!c) return;
  burst(c, { dur: 0.55, freq: 700, sweep: 2400, q: 0.7, gain: 0.05 });
  burst(c, { at: 0.12, dur: 0.3, freq: 5200, q: 1.5, gain: 0.012 });
  thump(c, { at: 1.45, from: 120, to: 55, dur: 0.16, gain: 0.14 });
  burst(c, { at: 1.45, dur: 0.08, freq: 900, q: 0.8, gain: 0.035 });
}

/** the tasting card closing */
export function playClose() {
  const c = ready();
  if (!c) return;
  burst(c, { dur: 0.09, freq: 1800, sweep: 900, q: 1, gain: 0.03 });
}
