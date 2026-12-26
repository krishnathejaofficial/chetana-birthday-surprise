import confetti from 'canvas-confetti';

export const DAY = 864e5;
export const pad = n => String(n).padStart(2, '0');
export const fmt = n => Math.floor(n).toLocaleString('en-IN');
export const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
export const parseDate = v => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
export const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const fmtDate = d => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const ordinal = n => {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};
export const pick = (arr, not) => {
  if (arr.length < 2) return 0;
  let i; do { i = Math.floor(Math.random() * arr.length); } while (i === not);
  return i;
};

export function diffYMD(from, to) {
  let y = to.getFullYear() - from.getFullYear();
  let m = to.getMonth() - from.getMonth();
  let d = to.getDate() - from.getDate();
  if (d < 0) { m--; d += new Date(to.getFullYear(), to.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  return { y, m, d };
}

/** Local yyyy-mm-dd key for a date. */
export const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Last n day keys, oldest first. */
export const lastDays = (n, from = new Date()) => Array.from({ length: n }, (_, i) => addDays(from, i - n + 1));
export const shortDay = d => d.toLocaleDateString('en-IN', { weekday: 'narrow' });
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const numOr = (v, f = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : f; };
export function smartNum(n, digits = 3) {
  if (!Number.isFinite(n)) return '–';
  if (n === 0) return '0';
  const a = Math.abs(n);
  if (a >= 1e6 || a < 1e-3) return n.toExponential(2);
  return String(parseFloat(n.toPrecision(digits + 1)));
}

/** Gentle chime using WebAudio (no audio file needed). */
export function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.9);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.18); o.stop(ctx.currentTime + i * 0.18 + 1);
    });
    setTimeout(() => ctx.close(), 2000);
  } catch { /* ignore */ }
}

export const isSameMonthDay = (a, b) => a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function nextOccurrence(date, now) {
  let n = new Date(now.getFullYear(), date.getMonth(), date.getDate());
  if (n <= now) n = new Date(now.getFullYear() + 1, date.getMonth(), date.getDate());
  return n;
}

/* ---------- Confetti ---------- */
const COLORS = ['#ff4d7d', '#ff8fab', '#ffd6e0', '#f2c48d', '#ffffff'];
let heart;
function heartShape() {
  if (heart === undefined) {
    try {
      heart = confetti.shapeFromPath({ path: 'M167 72c19-38 37-56 75-56 42 0 76 33 76 75 0 76-76 151-151 227-76-76-151-151-151-227 0-42 33-75 75-75 38 0 57 18 76 56z' });
    } catch { heart = null; }
  }
  return heart;
}
/** 'friend' (main birthday page) or 'memories' (private section). Set on <html data-mode>. */
export const isMemories = () => document.documentElement.dataset.mode === 'memories';
export function burst(extra = {}) {
  const h = isMemories() ? heartShape() : null;
  confetti({
    particleCount: 110, spread: 85, origin: { y: 0.65 }, scalar: 1.15, ticks: 220,
    colors: COLORS, disableForReducedMotion: true,
    shapes: h ? [h, h, 'circle'] : ['star', 'circle', 'star'],
    ...extra
  });
}
export function bigBurst() {
  burst({ particleCount: 90, angle: 60, spread: 70, origin: { x: 0, y: 0.7 } });
  burst({ particleCount: 90, angle: 120, spread: 70, origin: { x: 1, y: 0.7 } });
  setTimeout(() => burst({ particleCount: 120, spread: 120, origin: { y: 0.45 } }), 350);
}
export function fireworks(duration = 2500) {
  const end = Date.now() + duration;
  (function frame() {
    burst({ particleCount: 6, angle: 60, spread: 55, origin: { x: 0, y: 0.8 } });
    burst({ particleCount: 6, angle: 120, spread: 55, origin: { x: 1, y: 0.8 } });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

export const vibrate = p => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* ignore */ } };

/** URL preview flags, e.g. ?bday=1 to preview birthday mode on any day. */
export const flag = name => { try { return new URLSearchParams(location.search).has(name); } catch { return false; } };
/** True on her birthday (1 Jan), or when previewing with ?bday=1. */
export const isBirthdayNow = (now, birth) => isSameMonthDay(now, birth) || flag('bday');

/**
 * Which birthday the site is celebrating right now, so it keeps working every year.
 * Up to 60 days after the birthday it is the one just celebrated; after that, the next one.
 */
export function celebration(birth, now = new Date()) {
  const thisYear = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
  const sinceThis = (now - thisYear) / DAY;
  const year = sinceThis >= 0 && sinceThis < 60 ? now.getFullYear() : nextOccurrence(birth, now).getFullYear();
  const age = year - birth.getFullYear();
  return { age, ageth: ordinal(age), prev: age - 1, year };
}

/** Fills {age} {ageth} {prev} {year} tokens in a string. */
export const fillAge = (s, c) => String(s)
  .replace(/\{ageth\}/g, c.ageth).replace(/\{age\}/g, c.age).replace(/\{prev\}/g, c.prev).replace(/\{year\}/g, c.year);

/** Whole years (with one decimal) between two dates. */
export const yearsBetween = (a, b = new Date()) => Math.floor(((b - a) / (365.25 * DAY)) * 2) / 2;
