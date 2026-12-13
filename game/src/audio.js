// Dockside sounds, all synthesized: cast whoosh, splash, bite plip,
// reel clicks, surge strain and the coin chime when a catch is logged.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime;
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain || 0.08, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain, lowpass) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass || 900;
  const amp = ac.createGain();
  amp.gain.value = gain || 0.12;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  cast() { noiseBurst(0.35, 0.06, 2400); tone(700, 0.3, "sine", 0.02, 180); },
  splash() { noiseBurst(0.4, 0.16, 700); },
  nibble() { tone(520, 0.09, "sine", 0.05, 380); },
  bite() { tone(880, 0.16, "square", 0.06, 1320); noiseBurst(0.25, 0.14, 900); },
  hook() { tone(300, 0.2, "triangle", 0.1, 640); },
  reelClick() { tone(1500, 0.03, "square", 0.015); },
  surge() { tone(140, 0.5, "sawtooth", 0.05, 90); },
  snap() { noiseBurst(0.18, 0.2, 3200); tone(900, 0.3, "sine", 0.07, 120); },
  caught() { [523, 659, 784, 1046].forEach((f, i) =>
    setTimeout(() => tone(f, 0.22, "triangle", 0.09), i * 95)); },
  coin() { tone(1568, 0.12, "square", 0.04); setTimeout(() => tone(2093, 0.2, "square", 0.04), 70); },
  buy() { tone(784, 0.14, "triangle", 0.08); setTimeout(() => tone(1175, 0.2, "triangle", 0.08), 90); },
  denied() { tone(196, 0.25, "square", 0.05, 147); },
  dayEnd() { [392, 330, 262].forEach((f, i) =>
    setTimeout(() => tone(f, 0.35, "triangle", 0.08), i * 180)); },
  journal() { tone(1318, 0.18, "triangle", 0.07); setTimeout(() => tone(1760, 0.3, "triangle", 0.07), 110); },
};
