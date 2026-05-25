let audioCtx = null;

function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playTone(type, freq1, freq2, duration, volume = 0.3) {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq1, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq2, ctx.currentTime + duration);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration + 0.01);
  } catch (e) {}
}

function playNoise(duration, volume = 0.2) {
  try {
    const ctx = getCtx();
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    source.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    source.start(ctx.currentTime);
  } catch (e) {}
}

export function sfxShoot() {
  playTone('square', 900, 200, 0.06, 0.22);
  playNoise(0.04, 0.18);
}

export function sfxBulletHit() {
  playTone('sine', 350, 80, 0.12, 0.28);
  playNoise(0.05, 0.14);
}

export function sfxPlayerHurt() {
  playTone('square', 440, 220, 0.3, 0.38);
  playTone('square', 460, 240, 0.3, 0.32);
}

export function sfxVenomHit() {
  playTone('sine', 180, 55, 0.22, 0.32);
  playNoise(0.09, 0.22);
}

export function sfxLevelClear() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => {
    setTimeout(() => playTone('square', freq, freq, 0.35, 0.28), i * 130);
  });
}

export function sfxMissileLaunch() {
  playTone('sine', 260, 1900, 0.28, 0.18);
  playNoise(0.2, 0.12);
}

export function sfxExplosion() {
  playTone('triangle', 90, 18, 0.55, 0.65);
  playNoise(0.5, 0.7);
  playTone('sine', 200, 45, 0.35, 0.3);
}

export function sfxJump() {
  playTone('sine', 280, 620, 0.14, 0.18);
  playTone('square', 180, 400, 0.08, 0.08);
}

export function sfxDogHowl() {
  playTone('sawtooth', 120, 260, 0.18, 0.22);
  playTone('sine', 180, 80, 0.25, 0.16);
  playNoise(0.08, 0.08);
}

export function sfxBossLaugh() {
  playTone('sawtooth', 110, 340, 0.22, 0.3);
  setTimeout(() => playTone('sawtooth', 280, 100, 0.2, 0.24), 230);
  playNoise(0.09, 0.07);
}

export function sfxBoltWhoosh() {
  playTone('sine', 600, 120, 0.18, 0.22);
  playNoise(0.06, 0.12);
}
