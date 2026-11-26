"use client";

/** Efectos de sonido sintetizados con Web Audio (sin archivos de audio). */
let ctx: AudioContext | null = null;
const KEY = "qracer-mute";

export const isMuted = () => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
};
export const setMuted = (m: boolean) => {
  try { localStorage.setItem(KEY, m ? "1" : "0"); } catch { /* sin storage */ }
  window.dispatchEvent(new Event("qracer-mute"));
};
export const subscribeMuted = (cb: () => void) => {
  window.addEventListener("qracer-mute", cb);
  return () => window.removeEventListener("qracer-mute", cb);
};

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.16) {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const vibrate = (p: number | number[]) => {
  try { navigator.vibrate?.(p); } catch { /* no soportado */ }
};

export const sfx = {
  tap() { if (!isMuted()) tone(520, 0, 0.06, "triangle", 0.08); },
  correct() {
    vibrate(40);
    if (isMuted()) return;
    tone(660, 0, 0.14, "triangle");
    tone(880, 0.12, 0.22, "triangle");
  },
  wrong() {
    vibrate([60, 40, 60]);
    if (isMuted()) return;
    tone(220, 0, 0.22, "sawtooth", 0.1);
    tone(160, 0.18, 0.3, "sawtooth", 0.1);
  },
  finish(score: number) {
    if (isMuted()) return;
    const notes = score >= 7 ? [523, 659, 784, 1047] : score >= 5 ? [440, 554, 659] : [392, 440];
    notes.forEach((n, i) => tone(n, i * 0.13, 0.25, "triangle", 0.13));
  },
  thanks() {
    if (isMuted()) return;
    [784, 988, 1175].forEach((n, i) => tone(n, i * 0.1, 0.22, "sine", 0.12));
  },
};
