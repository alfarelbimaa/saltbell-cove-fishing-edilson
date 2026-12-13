// Every sound is synthesised live with WebAudio — no audio files ship.

let ctx = null;
let muted = false;
let waveTimer = null;

export function setMuted(value) {
  muted = value;
  if (muted && waveTimer) {
    clearInterval(waveTimer);
    waveTimer = null;
  }
}
export const isMuted = () => muted;

function ensureContext() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, lowpass = 1200, delay = 0) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  castCharge: () => tone(220, 0.12, "triangle", 0.05, 330),
  castRelease: () => noiseBurst(0.35, 0.08, 2400),
  splash: () => { noiseBurst(0.3, 0.14, 900); tone(180, 0.18, "sine", 0.06, 90); },
  nibble: () => tone(880, 0.06, "square", 0.035),
  bite: () => { tone(1318, 0.35, "sine", 0.16); tone(1975, 0.3, "sine", 0.08, null, 0.02); },
  hook: () => { noiseBurst(0.15, 0.1, 3000); tone(520, 0.12, "triangle", 0.1, 780); },
  reelClick: () => tone(1400, 0.03, "square", 0.025),
  strain: () => tone(96, 0.16, "sawtooth", 0.05, 72),
  snap: () => { noiseBurst(0.12, 0.16, 4000); tone(1200, 0.2, "square", 0.06, 300); },
  escape: () => tone(440, 0.3, "triangle", 0.08, 220),
  catchFish: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.11, null, i * 0.09)),
  coin: () => { tone(1568, 0.12, "square", 0.05); tone(2093, 0.18, "square", 0.045, null, 0.07); },
  buy: () => { tone(784, 0.14, "triangle", 0.1); tone(1175, 0.2, "triangle", 0.1, null, 0.09); },
  denied: () => tone(196, 0.2, "square", 0.06, 147),
  bell: () => { tone(1046, 0.9, "sine", 0.14); tone(1568, 0.7, "sine", 0.06, null, 0.03); },
  gull: () => tone(1500, 0.18, "sine", 0.03, 1100),
};

export function startAmbience() {
  if (waveTimer || muted) return;
  const wave = () => noiseBurst(2.4, 0.028, 480);
  wave();
  waveTimer = setInterval(() => {
    wave();
    if (Math.random() < 0.3) sfx.gull();
  }, 4200);
}
