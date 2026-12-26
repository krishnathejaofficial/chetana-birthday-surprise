import { BACKEND_URL } from '../data/backend';

export const hasBackend = () => /^https:\/\/script\.google(usercontent)?\.com\//.test(BACKEND_URL);

const TOKEN = 'chat.token';
export const session = {
  get: () => { try { return JSON.parse(localStorage.getItem(TOKEN)) || null; } catch { return null; } },
  set: s => localStorage.setItem(TOKEN, JSON.stringify(s)),
  clear: () => { localStorage.removeItem(TOKEN); localStorage.removeItem('chat.cache'); }
};

export const device = () => {
  const ua = navigator.userAgent;
  return /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Browser';
};

/**
 * Calls the Apps Script web app. A text/plain body keeps it a "simple" request,
 * so the browser does not need a CORS preflight, which Apps Script cannot answer.
 */
export async function api(action, body = {}, { auth = false, timeout = 30000 } = {}) {
  if (!hasBackend()) throw new Error('Backend not connected');
  const payload = { action, ...body };
  if (auth) payload.token = session.get()?.token;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeout);
  try {
    const res = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: ctl.signal
    });
    const data = await res.json();
    if (data.error === 'auth') { session.clear(); window.dispatchEvent(new Event('chat-auth')); }
    return data;
  } finally { clearTimeout(t); }
}

/** File/Blob to base64 without the data: prefix. */
export const toBase64 = blob => new Promise((ok, bad) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(',')[1]);
  r.onerror = bad;
  r.readAsDataURL(blob);
});

/** Shrinks a photo to at most `max` px on its long side, as JPEG. Works with iPhone HEIC photos in Safari. */
export async function compressImage(file, max = 1440, quality = 0.82) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(ok => c.toBlob(ok, 'image/jpeg', quality));
  } finally { URL.revokeObjectURL(url); }
}

const mediaCache = new Map();
/** Loads a chat photo or voice note once and keeps it as an object URL. */
export function loadMedia(id) {
  if (!mediaCache.has(id)) {
    mediaCache.set(id, api('media', { id }, { auth: true, timeout: 60000 }).then(r => {
      if (!r.ok) throw new Error(r.error || 'Could not load');
      const bin = atob(r.data), bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([bytes], { type: r.mime }));
    }).catch(e => { mediaCache.delete(id); throw e; }));
  }
  return mediaCache.get(id);
}
