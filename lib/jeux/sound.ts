/**
 * Sons de retour des jeux, synthétisés avec la Web Audio API : aucun fichier
 * audio à charger. Le contexte est créé au premier geste de l'utilisateur
 * (règle d'autoplay des navigateurs). `setSoundEnabled(false)` coupe tout.
 */
export type SoundName = 'tap' | 'agree' | 'disagree' | 'tick' | 'win' | 'pass' | 'swipe' | 'reveal';

let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

export function isSoundEnabled() {
  return enabled;
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!ctx) ctx = new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** À appeler sur un geste utilisateur pour débloquer l'audio sur iOS. */
export function unlockAudio() {
  const c = getCtx();
  if (!c) return;
  try {
    const buf = c.createBuffer(1, 1, 22050);
    const src = c.createBufferSource();
    src.buffer = buf;
    src.connect(c.destination);
    src.start(0);
  } catch {
    /* ignore */
  }
}

type Note = { f: number; t: number; d: number; type?: OscillatorType; g?: number };

function play(notes: Note[]) {
  if (!enabled) return;
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  notes.forEach((n) => {
    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = n.type ?? 'sine';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      const g = n.g ?? 0.12;
      gain.gain.setValueAtTime(0.0001, now + n.t);
      gain.gain.exponentialRampToValueAtTime(g, now + n.t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    } catch {
      /* ignore */
    }
  });
}

export function sound(name: SoundName) {
  switch (name) {
    case 'tap':
      play([{ f: 660, t: 0, d: 0.06, type: 'triangle', g: 0.08 }]);
      break;
    case 'swipe':
      play([{ f: 520, t: 0, d: 0.05, type: 'triangle', g: 0.06 }, { f: 780, t: 0.04, d: 0.05, type: 'triangle', g: 0.05 }]);
      break;
    case 'tick':
      play([{ f: 1200, t: 0, d: 0.04, type: 'square', g: 0.05 }]);
      break;
    case 'pass':
      play([{ f: 440, t: 0, d: 0.12, type: 'sine', g: 0.08 }, { f: 330, t: 0.1, d: 0.16, type: 'sine', g: 0.06 }]);
      break;
    case 'reveal':
      play([{ f: 523, t: 0, d: 0.1 }, { f: 659, t: 0.08, d: 0.12 }]);
      break;
    case 'agree':
      play([{ f: 523, t: 0, d: 0.12 }, { f: 659, t: 0.1, d: 0.12 }, { f: 784, t: 0.2, d: 0.22 }]);
      break;
    case 'disagree':
      play([{ f: 392, t: 0, d: 0.14, type: 'triangle' }, { f: 330, t: 0.12, d: 0.24, type: 'triangle' }]);
      break;
    case 'win':
      play([
        { f: 523, t: 0, d: 0.12 },
        { f: 659, t: 0.1, d: 0.12 },
        { f: 784, t: 0.2, d: 0.12 },
        { f: 1047, t: 0.3, d: 0.4, g: 0.14 },
      ]);
      break;
  }
}

/** Petite vibration si l'appareil le permet (Android surtout). */
export function vibrate(pattern: number | number[] = 12) {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern);
  } catch {
    /* ignore */
  }
}
