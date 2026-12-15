"use strict";
/* Tiny synthesized sound kit: no audio files, everything is oscillators. */
const LanternAudio = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, delay, length, type, gainPeak, slideTo) {
    if (muted || !ensure()) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + length);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainPeak || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + length + 0.05);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    find(combo) {
      const base = 523.25 * Math.pow(1.0595, Math.min(combo, 8));
      tone(base, 0, 0.16, "triangle", 0.14);
      tone(base * 1.25, 0.07, 0.18, "triangle", 0.13);
      tone(base * 1.5, 0.14, 0.26, "sine", 0.12);
    },
    wrong() { tone(196, 0, 0.22, "sawtooth", 0.055, 147); },
    hint() { tone(880, 0, 0.3, "sine", 0.08); tone(1318, 0.12, 0.36, "sine", 0.06); },
    tick() { tone(1046, 0, 0.07, "square", 0.03); },
    chapter() { [392, 523, 659].forEach((f, i) => tone(f, i * 0.09, 0.24, "triangle", 0.1)); },
    win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, "triangle", 0.12)); },
    lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.4, "triangle", 0.1)); },
  };
})();
