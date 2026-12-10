// Gera a batida de baque virado (alfaia, caixa, gonguê, mineiro) sintetizada, sem samples:
// assets/beat-<versão>.wav, alinhada às cenas de versions.js. Uso: node tools/beat.cjs
const fs = require("fs");
const path = require("path");
const { BEAT, VERSIONS, pulseHits, duration } = require("../versions.js");

const SR = 44100;
let seed = 7; // ruído determinístico
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;

function render(version) {
  const total = duration(version) + 1.5; // cauda
  const L = new Float32Array(Math.ceil(total * SR)), R = new Float32Array(L.length);
  const add = (t, buf, pan = 0, gain = 1) => {
    const i0 = Math.round(t * SR), gl = gain * (1 - Math.max(0, pan)), gr = gain * (1 + Math.min(0, pan));
    for (let i = 0; i < buf.length && i0 + i < L.length; i++) { L[i0 + i] += buf[i] * gl; R[i0 + i] += buf[i] * gr; }
  };
  const voice = (dur, f) => { const b = new Float32Array(Math.round(dur * SR)); for (let i = 0; i < b.length; i++) b[i] = f(i / SR); return b; };

  const alfaia = (big = 1) => { let ph = 0; return voice(0.9 + big * 0.4, (t) => {
    const f = 52 + 110 * Math.exp(-t / 0.035); ph += (2 * Math.PI * f) / SR;
    return Math.tanh(1.6 * (Math.sin(ph) * Math.exp(-t / (0.22 + 0.18 * big)) + rnd() * 0.5 * Math.exp(-t / 0.006))) * 0.9;
  }); };
  const sub = () => voice(1.8, (t) => Math.sin(2 * Math.PI * 41 * t) * Math.exp(-t / 0.7) * Math.min(1, t / 0.004));
  const caixa = () => { let p = 0; return voice(0.12, (t) => { const n = rnd(), h = n - p; p = n; return h * Math.exp(-t / 0.035); }); };
  const gongue = (f) => voice(0.6, (t) => (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 2.76 * t) +
    0.25 * Math.sin(2 * Math.PI * f * 5.4 * t)) * Math.exp(-t / 0.16) * 0.5);
  const mineiro = () => voice(0.07, (t) => rnd() * Math.exp(-t / 0.018) * Math.min(1, t / 0.008));

  const A1 = alfaia(1), A0 = alfaia(0), SUB = sub(), CX = caixa(), GL = gongue(560), GH = gongue(820), MI = mineiro();
  const groove = (t0, beats) => {
    for (let b = 0; b < beats; b += 4) {
      const bar = (x) => (b + x < beats ? t0 + (b + x) * BEAT : null);
      [0, 1.5, 2, 3, 3.5].forEach((x) => bar(x) != null && add(bar(x), A0, -0.1, x === 0 ? 0.75 : 0.55));
      for (let x = 0; x < 4; x += 0.25) bar(x) != null && add(bar(x), CX, 0.35, x % 1 === 0.5 ? 0.2 : 0.07);
      [[0, GL], [1, GH], [1.5, GH], [2.5, GL], [3, GH]].forEach(([x, g]) => bar(x) != null && add(bar(x), g, -0.4, 0.16));
      for (let x = 0.5; x < 4; x += 1) bar(x) != null && add(bar(x), MI, 0.5, 0.1);
    }
  };

  let t = 0;
  VERSIONS[version].scenes.forEach(([name, n, o = {}], si) => {
    const B = (x) => t + x * BEAT;
    if (name === "pulse") pulseHits(n).forEach((h, i) => { add(B(h), i ? A0 : A1, 0, i ? 0.7 : 1); if (!i) add(B(h), SUB, 0, 0.6); });
    else if (name === "baque") { add(B(0), A1, 0, 1); add(B(0), SUB, 0, 0.9); add(B(0.6), GH, -0.3, 0.2); groove(B(4), n - 4); }
    else if (name === "end") {
      groove(B(0), 1); add(B(1), A1, 0, 1); add(B(1), SUB, 0, 0.8); add(B(1), GL, -0.3, 0.22);
      if (o.cta) { add(B(4.5), A0, 0, 0.45); add(B(4.5), GH, -0.3, 0.14); }
    } else { if (si > 0) add(B(0), SUB, 0, 0.35); groove(B(0), n); }
    t += n * BEAT;
  });

  // eco curto estéreo (sala), depois normaliza em -1 dBFS
  const d = Math.round(0.19 * SR);
  for (let i = d; i < L.length; i++) { L[i] += R[i - d] * 0.18; R[i] += L[i - d] * 0.18; }
  let peak = 0; for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = 0.89 / peak;
  const n = Math.round(duration(version) * SR); // corta no fim exato do filme
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
  }
  const out = path.join(__dirname, "..", "assets", `beat-${version}.wav`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, buf);
  console.log(out, (n / SR).toFixed(3) + "s");
}

for (const v in VERSIONS) if (VERSIONS[v].audio) render(v);
