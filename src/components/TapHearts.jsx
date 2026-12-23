import { useEffect } from 'react';

const HEART = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';
const STAR = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6Z"/></svg>';
const COLORS = ['#ff4d7d', '#ff8fab', '#f2c48d', '#ffd6e0'];

/** Tiny sparkles (hearts inside Memories) float up wherever she taps an empty spot. */
export default function TapHearts() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onDown = e => {
      if (e.target.closest('button, a, input, textarea, canvas, .no-tap, [role="button"], .sheet, .lightbox')) return;
      for (let i = 0; i < 4; i++) {
        const el = document.createElement('span');
        el.className = 'tap-heart';
        el.innerHTML = document.documentElement.dataset.mode === 'memories' ? HEART : STAR;
        const size = 10 + Math.random() * 12;
        el.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${size}px;height:${size}px;color:${COLORS[i % 4]};--dx:${(Math.random() - 0.5) * 80}px;--dy:${-60 - Math.random() * 70}px;--r:${(Math.random() - 0.5) * 60}deg;animation-delay:${i * 40}ms`;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1300);
      }
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);
  return null;
}
