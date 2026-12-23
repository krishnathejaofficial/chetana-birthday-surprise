import { useEffect, useRef } from 'react';

/** Soft gradient orbs + drifting sparkles (hearts inside Memories) + film grain. */
export default function Ambient() {
  const ref = useRef(null);

  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const colors = ['255,77,125', '255,143,171', '242,196,141', '255,214,224'];
    let w, h, dpr, raf, items = [];
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
    };
    const make = initial => ({
      x: Math.random() * w, y: initial ? Math.random() * h : h + 40 * dpr,
      s: (8 + Math.random() * 16) * dpr, v: (0.15 + Math.random() * 0.35) * dpr,
      a: 0.06 + Math.random() * 0.16, sw: Math.random() * Math.PI * 2, sp: 0.005 + Math.random() * 0.01,
      c: colors[Math.floor(Math.random() * colors.length)], k: Math.random()
    });
    const heart = (x, y, s) => {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
      ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
      ctx.fill();
    };
    const sparkle = (x, y, s) => {
      const r = s / 2, cy = y + r, q = r * 0.22;
      ctx.beginPath();
      ctx.moveTo(x, cy - r); ctx.lineTo(x + q, cy - q); ctx.lineTo(x + r, cy); ctx.lineTo(x + q, cy + q);
      ctx.lineTo(x, cy + r); ctx.lineTo(x - q, cy + q); ctx.lineTo(x - r, cy); ctx.lineTo(x - q, cy - q);
      ctx.closePath(); ctx.fill();
    };
    const dot = (x, y, s) => { ctx.beginPath(); ctx.arc(x, y + s / 2, s * 0.18, 0, Math.PI * 2); ctx.fill(); };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const love = document.documentElement.dataset.mode === 'memories';
      for (const p of items) {
        ctx.fillStyle = `rgba(${p.c},${p.a})`;
        const x = p.x + Math.sin(p.sw) * 18 * dpr;
        if (love) heart(x, p.y, p.s);
        else if (p.k < 0.6) sparkle(x, p.y, p.s);
        else dot(x, p.y, p.s);
      }
    };
    const loop = () => {
      if (!document.hidden) {
        for (const p of items) {
          p.y -= p.v; p.sw += p.sp;
          if (p.y < -40 * dpr) Object.assign(p, make(false));
        }
        draw();
      }
      raf = requestAnimationFrame(loop);
    };
    resize();
    addEventListener('resize', resize);
    const count = innerWidth < 500 ? 16 : 26;
    for (let i = 0; i < count; i++) items.push(make(true));
    if (reduce) draw(); else loop();
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); };
  }, []);

  return (
    <>
      <div className="ambient" aria-hidden="true"><div className="orb a" /><div className="orb b" /><div className="orb c" /></div>
      <canvas ref={ref} className="hearts-bg" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
