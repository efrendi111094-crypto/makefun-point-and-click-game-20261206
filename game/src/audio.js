// audio.js — Emberwick Lantern: every sound is synthesized.
// No audio files: a tiny WebAudio synth plays clicks, chimes, a bell toll
// and a lamp-light whoosh, all from oscillators and filtered noise.
let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ctx() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, start, dur, type, vol) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ac.currentTime + start);
  gain.gain.linearRampToValueAtTime(vol || 0.12, ac.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.05);
}

export function playClick() {
  tone(620, 0, 0.07, 'triangle', 0.08);
}

export function playPickup() {
  tone(880, 0, 0.12, 'sine', 0.12);
  tone(1318, 0.08, 0.16, 'sine', 0.1);
}

export function playLampLight() {
  tone(392, 0, 0.3, 'sine', 0.1);
  tone(523, 0.1, 0.35, 'sine', 0.1);
  tone(784, 0.22, 0.5, 'sine', 0.09);
}

export function playBell() {
  tone(196, 0, 1.6, 'sine', 0.16);
  tone(294, 0.05, 1.4, 'sine', 0.1);
  tone(392, 0.1, 1.2, 'sine', 0.07);
}

export function playSuccess() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.3, 'sine', 0.11));
}

export function playStep() {
  tone(180, 0, 0.05, 'triangle', 0.03);
}

export function playTalk() {
  tone(520, 0, 0.06, 'triangle', 0.05);
  tone(660, 0.06, 0.06, 'triangle', 0.04);
}
