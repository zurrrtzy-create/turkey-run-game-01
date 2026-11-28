// Synthesised sound effects for Gobble Dash. WebAudio only, no audio files.
// Every sound is built from oscillators and filtered noise at call time.
'use strict';

function SoundFX() {
  this.ctx = null;
  this.muted = false;
  this.master = null;
}

SoundFX.prototype.ensure = function () {
  if (!this.ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    } catch (e) { this.ctx = null; }
  }
  if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  return this.ctx;
};

SoundFX.prototype.tone = function (freq, dur, type, vol, slideTo, delay) {
  if (this.muted) return;
  const ctx = this.ensure();
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.5, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(this.master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
};

SoundFX.prototype.noise = function (dur, vol, filterFreq, delay) {
  if (this.muted) return;
  const ctx = this.ensure();
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filt = ctx.createBiquadFilter();
  filt.type = 'bandpass';
  filt.frequency.value = filterFreq || 1200;
  filt.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol || 0.4, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filt); filt.connect(g); g.connect(this.master);
  src.start(t0);
};

// The turkey's signature gobble: two wobbling low honks.
SoundFX.prototype.gobble = function () {
  this.tone(320, 0.09, 'sawtooth', 0.35, 210);
  this.tone(260, 0.11, 'sawtooth', 0.35, 170, 0.09);
  this.tone(300, 0.08, 'sawtooth', 0.25, 220, 0.19);
};

SoundFX.prototype.flap = function () { this.noise(0.16, 0.35, 900); };
SoundFX.prototype.pickup = function () {
  this.tone(880, 0.08, 'sine', 0.4, 1320);
  this.tone(1320, 0.1, 'sine', 0.3, 1760, 0.07);
};
SoundFX.prototype.feather = function () {
  [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.35, 0, i * 0.07));
};
SoundFX.prototype.hit = function () {
  this.noise(0.2, 0.5, 300);
  this.tone(140, 0.25, 'square', 0.4, 60);
};
SoundFX.prototype.nearMiss = function () { this.noise(0.12, 0.3, 2400); this.tone(1500, 0.1, 'sine', 0.2, 2200); };
SoundFX.prototype.alarm = function () { this.tone(520, 0.14, 'square', 0.22, 780); this.tone(780, 0.14, 'square', 0.22, 520, 0.15); };
SoundFX.prototype.escape = function () {
  [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.4, 0, i * 0.11));
  this.gobble();
};
SoundFX.prototype.caught = function () {
  [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.28, 'sawtooth', 0.3, 0, i * 0.22));
};
SoundFX.prototype.click = function () { this.tone(660, 0.05, 'sine', 0.25); };
