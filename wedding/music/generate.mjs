// Original instrumentals for the invite, synthesised from scratch: no samples,
// no recordings, nothing to license. Each one loops without a gap.
// Run: node wedding/music/generate.mjs  (needs ffmpeg) → public/wedding/music/*.mp3

import { spawnSync } from "node:child_process";

const SR = 44100;
const TAU = Math.PI * 2;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

class Song {
  constructor(bpm, beats, sa) {
    this.beat = 60 / bpm;
    this.n = Math.round(beats * this.beat * SR);
    this.sa = sa; // Hz
    this.dry = [new Float32Array(this.n), new Float32Array(this.n)];
    this.wet = [new Float32Array(this.n), new Float32Array(this.n)];
  }
  hz(semi) { return this.sa * 2 ** (semi / 12); }
  /** Adds a sound at a beat. Tails wrap to the start, so the loop has no seam. */
  add(atBeat, samples, gain, pan = 0, send = 0.3) {
    const start = Math.round(atBeat * this.beat * SR);
    const l = gain * Math.cos(((pan + 1) * Math.PI) / 4), r = gain * Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = 0; i < samples.length; i++) {
      const k = (((start + i) % this.n) + this.n) % this.n, s = samples[i];
      this.dry[0][k] += s * l; this.dry[1][k] += s * r;
      this.wet[0][k] += s * l * send; this.wet[1][k] += s * r * send;
    }
  }
}

/** Plucked string (Karplus–Strong). bright 0..1, decay in seconds. */
function pluck(hz, seconds, { bright = 0.6, decay = 2, position = 0.18 } = {}) {
  const out = new Float32Array(Math.round(seconds * SR));
  const period = SR / hz, size = Math.floor(period - 0.5), frac = period - 0.5 - size;
  const line = new Float32Array(size);
  let lp = 0;
  for (let i = 0; i < size; i++) { lp += (rnd() - lp) * (0.15 + bright * 0.85); line[i] = lp; }
  const comb = Math.max(1, Math.round(size * position)), copy = line.slice();
  for (let i = 0; i < size; i++) line[i] = copy[i] - copy[(i + size - comb) % size];
  const loss = 0.001 ** (period / SR / decay);
  let p = 0, prev = 0, apIn = 0, apOut = 0;
  const c = (1 - frac) / (1 + frac);
  for (let i = 0; i < out.length; i++) {
    const x = line[p], avg = (x + prev) * 0.5 * loss;
    prev = x;
    const ap = c * avg + apIn - c * apOut;
    apIn = avg; apOut = ap; line[p] = ap;
    p = (p + 1) % size;
    out[i] = x * Math.min(1, (out.length - i) / 2000);
  }
  return out;
}

/** Struck string pair, slightly detuned: santoor. */
function santoor(hz, seconds) {
  const a = pluck(hz, seconds, { bright: 0.75, decay: 2.6, position: 0.12 }), b = pluck(hz * 1.0016, seconds, { bright: 0.6, decay: 2.2, position: 0.15 });
  return a.map((v, i) => (v + b[i]) * 0.5);
}

/** Bamboo flute. notes: [semitone, beats][] played in one breath, with glides. */
function flute(song, notes) {
  const total = notes.reduce((t, [, b]) => t + b, 0) * song.beat;
  const out = new Float32Array(Math.round((total + 0.25) * SR));
  let phase = 0, f = song.hz(notes[0][0]), idx = 0, left = notes[0][1] * song.beat * SR, n1 = 0, since = 0, env = 0;
  for (let i = 0; i < out.length; i++) {
    if (left <= 0 && idx < notes.length - 1) { idx++; left += notes[idx][1] * song.beat * SR; since = 0; }
    left--; since++;
    f += (song.hz(notes[idx][0]) - f) * 0.00075;
    const t = since / SR, vib = Math.min(1, Math.max(0, t - 0.25) * 2) * 0.006 * Math.sin(TAU * 5.1 * (i / SR));
    phase += (TAU * f * (1 + vib)) / SR;
    const target = i / SR < total ? 0.85 + 0.15 * Math.sin(TAU * 0.7 * (i / SR)) : 0;
    env += (target - env) * (target ? 0.00035 : 0.0004);
    n1 += (rnd() - n1) * 0.22;
    out[i] = env * (Math.sin(phase) + 0.22 * Math.sin(2 * phase) + 0.09 * Math.sin(3 * phase) + n1 * 0.07);
  }
  return out;
}

/** Double-reed lead for the baraat tune. */
function reed(song, semi, beats) {
  const out = new Float32Array(Math.round((beats * song.beat + 0.08) * SR)), hz = song.hz(semi);
  let phase = 0, env = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR, scoop = 1 - 0.035 * Math.exp(-t * 22), vib = 1 + 0.007 * Math.min(1, t * 4) * Math.sin(TAU * 5.8 * t);
    phase += (TAU * hz * scoop * vib) / SR;
    env += ((t < beats * song.beat * 0.92 ? 1 : 0) - env) * 0.0016;
    let s = 0;
    for (let h = 1; h <= 9; h++) s += (Math.sin(h * phase) * [0, 0.5, 0.8, 0.75, 0.5, 0.36, 0.22, 0.14, 0.08, 0.05][h]) / 1.6;
    out[i] = env * Math.tanh(s * 0.9);
  }
  return out;
}

function drum(parts, seconds, click = 0) {
  const out = new Float32Array(Math.round(seconds * SR));
  for (const { f0, f1 = f0, glide = 30, decay, gain } of parts) {
    let phase = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i / SR;
      phase += (TAU * (f1 + (f0 - f1) * Math.exp(-t * glide))) / SR;
      out[i] += gain * Math.sin(phase) * Math.exp(-t / decay) * Math.min(1, t * 900);
    }
  }
  for (let i = 0; i < Math.min(out.length, 900); i++) out[i] += click * rnd() * Math.exp(-i / 160);
  return out;
}
const tabla = (song) => {
  const t = song.sa * 2;
  return {
    na: drum([{ f0: t, decay: 0.07, gain: 0.35 }, { f0: t * 2, decay: 0.16, gain: 0.5 }, { f0: t * 3, decay: 0.1, gain: 0.25 }], 0.5, 0.35),
    tin: drum([{ f0: t, decay: 0.3, gain: 0.6 }, { f0: t * 2, decay: 0.12, gain: 0.25 }], 0.7, 0.15),
    ge: drum([{ f0: 68, f1: 104, glide: 9, decay: 0.24, gain: 1 }, { f0: 190, f1: 160, decay: 0.05, gain: 0.3 }], 0.7, 0.12),
    ke: drum([{ f0: 170, f1: 120, decay: 0.03, gain: 0.6 }], 0.15, 0.4),
  };
};
const dhol = {
  dha: drum([{ f0: 118, f1: 66, glide: 26, decay: 0.2, gain: 1.1 }, { f0: 230, f1: 180, decay: 0.05, gain: 0.4 }], 0.6, 0.35),
  na: drum([{ f0: 420, f1: 360, decay: 0.06, gain: 0.55 }, { f0: 790, decay: 0.035, gain: 0.35 }], 0.25, 0.7),
};

/** Four strings plucked in turn, under everything. */
function tanpura(song, every, gain) {
  const strings = [-5, 0, 0.04, -12];
  for (let b = 0, i = 0; b < song.n / SR / song.beat - 0.01; b += every, i++) {
    const v = pluck(song.hz(strings[i % 4]), 5, { bright: 0.9, decay: 5, position: 0.06 });
    song.add(b, v, gain, (i % 4) / 4 - 0.35, 0.35);
  }
}

/** Simple stereo room, run twice round the loop so its tail wraps too. */
function reverb(song, amount) {
  const { n, wet, dry } = song;
  for (const ch of [0, 1]) {
    const combs = [1557, 1617, 1491, 1422, 1277, 1356].map((d) => ({ buf: new Float32Array(d + ch * 23), p: 0, lp: 0 }));
    const aps = [225, 556, 441].map((d) => ({ buf: new Float32Array(d + ch * 23), p: 0 }));
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) {
        let s = 0;
        for (const c of combs) {
          const y = c.buf[c.p];
          c.lp += (y - c.lp) * 0.62;
          c.buf[c.p] = wet[ch][i] + c.lp * 0.86;
          c.p = (c.p + 1) % c.buf.length;
          s += y;
        }
        s /= 6;
        for (const a of aps) {
          const y = a.buf[a.p] - s * 0.5;
          a.buf[a.p] = s + y * 0.5;
          a.p = (a.p + 1) % a.buf.length;
          s = y;
        }
        if (pass) dry[ch][i] += s * amount;
      }
    }
  }
}

function save(song, name, { room = 1.6 } = {}) {
  reverb(song, room);
  let power = 0;
  for (const ch of song.dry) for (const v of ch) power += v * v;
  const gain = 0.13 / Math.sqrt(power / (2 * song.n)); // every track equally loud
  const pcm = Buffer.alloc(song.n * 4);
  let peak = 0;
  for (let i = 0; i < song.n; i++) for (const ch of [0, 1]) {
    const v = Math.tanh(song.dry[ch][i] * gain * 1.1) * 0.92;
    peak = Math.max(peak, Math.abs(v));
    pcm.writeInt16LE(Math.round(v * 32767), (i * 2 + ch) * 2);
  }
  const out = `public/wedding/music/${name}.mp3`;
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "s16le", "-ar", `${SR}`, "-ac", "2", "-i", "-", "-b:a", "112k", "-metadata", `title=${name}`, "-metadata", "artist=Nimantran", out], { input: pcm });
  if (r.status !== 0) throw new Error(String(r.stderr));
  console.log(out, (song.n / SR).toFixed(1) + " s", "peak", peak.toFixed(2));
}

// ── Haveli Morning: bansuri over a tanpura, in the five notes of Bhupali ──
{
  const s = new Song(60, 48, 261.63 / 2);
  tanpura(s, 1, 0.34);
  const phrases = [
    [1, [[12, 1.5], [14, 0.5], [16, 2.5]]], [6.5, [[19, 1], [16, 0.5], [14, 0.5], [12, 3]]],
    [13, [[16, 0.75], [19, 0.75], [21, 2.5]]], [18, [[24, 1.5], [21, 0.5], [19, 0.5], [16, 2.5]]],
    [25, [[19, 0.5], [21, 0.5], [24, 3]]], [30, [[26, 1], [24, 0.5], [21, 0.5], [19, 2.5]]],
    [36, [[16, 0.5], [19, 0.5], [16, 0.5], [14, 0.5], [12, 2.5]]], [42, [[7, 0.75], [9, 0.75], [12, 3.2]]],
  ];
  for (const [at, notes] of phrases) s.add(at, flute(s, notes), 0.3, 0.08, 0.55);
  for (let b = 0; b < 48; b += 4) [0, 7, 12, 16].forEach((n, i) => s.add(b + i * 0.5 + 2, santoor(s.hz(n + 12), 3), 0.1, -0.4 + i * 0.2, 0.5));
  save(s, "haveli-morning", { room: 2 });
}

// ── Mehfil: santoor and tabla in Yaman, the evening raga ──
{
  const s = new Song(88, 64, 293.66 / 2), t = tabla(s);
  tanpura(s, 2, 0.26);
  // Half-beat steps; null = let it ring.
  const a = [12, null, 14, 16, 18, null, 19, null, 18, 16, 14, null, 16, null, null, null];
  const b = [19, null, 21, 23, 24, null, 23, 21, 19, null, 18, 16, 14, null, 12, null];
  const c = [16, 18, 19, null, 23, null, 21, null, 24, 23, 21, 19, 18, null, 16, null];
  const d = [14, 16, 18, 21, 19, null, 16, null, 14, null, 11, 14, 12, null, null, null];
  [a, d, b, d, c, b, a, d].forEach((line, bar) =>
    line.forEach((n, i) => {
      if (n === null) return;
      const at = bar * 8 + i / 2;
      s.add(at, santoor(s.hz(n), 2.6), 0.46 + (i % 4 ? 0 : 0.1), -0.15, 0.4);
      if (i % 8 === 4) [0.125, 0.25, 0.375].forEach((k) => s.add(at + k, santoor(s.hz(n), 1.6), 0.2, 0.2, 0.4)); // tremolo
    })
  );
  // Keherwa: dha ge na ti | na ke dhi na
  for (let bar = 0; bar < 16; bar++) {
    if (bar < 2) continue;
    [["ge", "na"], ["ge"], ["na"], ["tin"], ["na"], ["ke"], ["ge", "tin"], ["na"]].forEach((hits, i) => hits.forEach((h) => s.add(bar * 4 + i / 2, t[h], h === "ge" ? 0.5 : 0.24, h === "ge" ? -0.1 : 0.2, 0.15)));
  }
  save(s, "mehfil");
}

// ── Baraat: dhol and a festive reed tune ──
{
  const s = new Song(112, 64, 293.66 / 2);
  tanpura(s, 4, 0.14);
  const A = [[12, 0.5], [12, 0.5], [16, 0.5], [17, 0.5], [19, 1], [19, 0.5], [21, 0.5], [19, 0.5], [17, 0.5], [16, 0.5], [14, 0.5], [16, 1.5], [null, 0.5]];
  const B = [[19, 0.5], [21, 0.5], [22, 0.5], [21, 0.5], [19, 1], [17, 0.5], [16, 0.5], [17, 0.5], [16, 0.5], [14, 0.5], [16, 0.5], [12, 1.5], [null, 0.5]];
  const C = [[24, 1], [22, 0.5], [21, 0.5], [22, 1], [21, 0.5], [19, 0.5], [21, 0.5], [19, 0.5], [17, 0.5], [16, 0.5], [19, 1.5], [null, 0.5]];
  [A, B, A, B, C, C, A, B].forEach((line, i) => {
    let at = i * 8;
    for (const [n, len] of line) {
      if (n !== null) {
        s.add(at, reed(s, n, len), 0.17, 0.05, 0.35);
        s.add(at, santoor(s.hz(n + (i >= 4 ? 0 : 12)), 1.4), 0.2, -0.35, 0.3);
      }
      at += len;
    }
  });
  // Bhangra chaal, with a swung off-beat
  for (let bar = 0; bar < 16; bar++) {
    const o = bar * 4;
    for (const [at, h, g] of [[0, "dha", 0.62], [0, "na", 0.3], [0.66, "na", 0.16], [1, "na", 0.3], [1.66, "dha", 0.45], [2, "na", 0.3], [2.66, "dha", 0.45], [3, "dha", 0.6], [3, "na", 0.3], [3.66, "na", 0.18]]) s.add(o + at, dhol[h], g, h === "na" ? 0.25 : -0.1, 0.16);
    [0, 2].forEach((x) => s.add(o + x, pluck(s.hz(x ? -5 : -12), 1, { bright: 0.2, decay: 0.8 }), 0.5, 0, 0.05));
  }
  save(s, "baraat", { room: 1.1 });
}

// ── First Dance: slow harp in 3/4 ──
{
  const s = new Song(84, 72, 261.63 / 2);
  const harp = (n, len = 3.2) => pluck(s.hz(n), len, { bright: 0.28, decay: 3.2, position: 0.42 });
  const chords = { C: [0, 7, 12, 16, 19], G: [-5, 2, 7, 11, 14], Am: [-3, 4, 9, 12, 16], F: [-7, 0, 5, 9, 12], Em: [-8, -1, 4, 7, 11], Dm: [-10, 2, 5, 9, 14] };
  const prog = ["C", "Em", "Am", "F", "C", "Am", "Dm", "G", "Am", "Em", "F", "C", "F", "Dm", "G", "G", "C", "Em", "Am", "F", "C", "G", "F", "C"];
  const tune = [[19, 2, 16, 1], [14, 2, 11, 1], [12, 2, 16, 1], [21, 3], [19, 2, 24, 1], [23, 1, 21, 2], [17, 2, 21, 1], [19, 3], [24, 2, 21, 1], [19, 2, 16, 1], [17, 1, 16, 1, 17, 1], [16, 3], [21, 2, 24, 1], [26, 2, 24, 1], [23, 2, 21, 1], [19, 3], [28, 2, 26, 1], [23, 2, 19, 1], [24, 2, 21, 1], [21, 3], [19, 1, 16, 1, 19, 1], [14, 2, 11, 1], [9, 1, 12, 2], [12, 3]];
  prog.forEach((name, bar) => {
    const ch = chords[name], at = bar * 3;
    [0, 1, 2, 3, 4, 3].forEach((k, i) => s.add(at + i / 2, harp(ch[k]), i ? 0.24 : 0.46, -0.3 + k * 0.12, 0.35));
    let b = 0;
    for (let i = 0; i < tune[bar].length; i += 2) {
      s.add(at + b, harp(tune[bar][i] + 12, 3), 0.5, 0.15, 0.5);
      if (bar >= 8) s.add(at + b, flute(s, [[tune[bar][i], tune[bar][i + 1] * 0.95]]), 0.085, 0.3, 0.7);
      b += tune[bar][i + 1];
    }
  });
  save(s, "first-dance", { room: 2 });
}
