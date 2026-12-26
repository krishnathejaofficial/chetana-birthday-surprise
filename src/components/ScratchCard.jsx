import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { HeartHandshake, RotateCcw, Sparkles } from 'lucide-react';
import { SCRATCH } from '../data/content';
import { burst, vibrate } from '../lib/utils';
import { Reveal, Section, SectionHead } from './ui';

/**
 * Gold scratch-off panel. Nothing is saved: after a reload the foil is back,
 * so it can be scratched again every visit.
 */
export function ScratchPanel({ children, className = '', label = 'S C R A T C H   H E R E', hint = 'with your finger', onReveal }) {
  const canvas = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (revealed) return;
    const c = canvas.current, ctx = c.getContext('2d', { willReadFrequently: true });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = c.getBoundingClientRect();
    c.width = rect.width * dpr; c.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    g.addColorStop(0, '#e9b97f'); g.addColorStop(0.35, '#f8dcb2'); g.addColorStop(0.5, '#d9a265'); g.addColorStop(0.7, '#f6d3a3'); g.addColorStop(1, '#c98f55');
    ctx.fillStyle = g; ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    for (let i = 0; i < 140; i++) ctx.fillRect(Math.random() * rect.width, Math.random() * rect.height, 2, 2);
    let scratched = false;
    const drawLabel = () => {
      if (scratched) return;
      ctx.fillStyle = '#7a3b1e'; ctx.textAlign = 'center';
      ctx.font = '700 13px Manrope, sans-serif';
      ctx.fillText(label, rect.width / 2, rect.height / 2 - 8);
      ctx.font = '30px "Great Vibes", cursive';
      ctx.fillText(hint, rect.width / 2, rect.height / 2 + 26);
    };
    if (document.fonts?.load) Promise.all([document.fonts.load('30px "Great Vibes"'), document.fonts.load('700 13px Manrope')]).then(drawLabel, drawLabel);
    else drawLabel();

    let drawing = false, last = null, moves = 0;
    const pos = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const check = () => {
      const { data } = ctx.getImageData(0, 0, c.width, c.height);
      let clear = 0;
      for (let i = 3; i < data.length; i += 64) if (data[i] === 0) clear++;
      if (clear / (data.length / 64) > 0.5) finish();
    };
    const scratch = p => {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 34; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo((last || p).x, (last || p).y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
      if (++moves % 12 === 0) check();
    };
    const finish = () => { drawing = false; setRevealed(true); burst({ particleCount: 120 }); vibrate([20, 30, 20]); onReveal?.(); };
    const down = e => { e.preventDefault(); scratched = true; drawing = true; last = null; c.setPointerCapture?.(e.pointerId); scratch(pos(e)); };
    const move = e => { if (drawing) { e.preventDefault(); scratch(pos(e)); } };
    const up = () => { drawing = false; last = null; };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    return () => {
      c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed, round]);

  return (
    <Reveal className={`scratch no-tap ${className}`}>
      <div className="scratch-inner">{children}</div>
      {!revealed && <canvas key={round} ref={canvas} className="scratch-foil" />}
      {revealed && (
        <motion.button className="scratch-again" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => { setRevealed(false); setRound(r => r + 1); }}>
          <RotateCcw size={13} />Scratch again
        </motion.button>
      )}
    </Reveal>
  );
}

export default function ScratchCard() {
  return (
    <Section id="scratch">
      <SectionHead eyebrow="A hidden promise" title="Scratch to *reveal*" sub="Something is hiding under the gold. Keep it for the hard days." />
      <ScratchPanel className="tall">
        <HeartHandshake size={28} className="gold" />
        <h3>{SCRATCH.title}</h3>
        <p className="promise-intro">{SCRATCH.message}</p>
        <ol className="promise-list">
          {SCRATCH.promises.map(([when, will], i) => (
            <motion.li key={when} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
              <span className="pl-when">{when}</span>
              <span className="pl-will">{will}</span>
            </motion.li>
          ))}
        </ol>
        <p className="promise-sign">{SCRATCH.sign}</p>
        <small><Sparkles size={12} />{SCRATCH.footer}</small>
      </ScratchPanel>
    </Section>
  );
}
