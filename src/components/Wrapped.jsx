import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, Sparkles, X } from 'lucide-react';
import { WRAPPED } from '../data/science';
import { bigBurst, fillAge } from '../lib/utils';

// The slides describe her 2026, so this stays a 22 → 23 keepsake in every later year.
const KEEPSAKE = { age: 23, ageth: '23rd', prev: 22, year: 2027 };
import { useScrollLock } from '../hooks';
import { Reveal, Section, SectionHead } from './ui';

const DURATION = 5200;

function Story({ onClose }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [t, setT] = useState(0);
  useScrollLock(true);

  const go = useCallback(d => {
    setT(0);
    setI(x => {
      const n = x + d;
      if (n >= WRAPPED.length) { onClose(); return x; }
      return Math.max(0, n);
    });
  }, [onClose]);

  useEffect(() => {
    if (paused) return;
    const start = performance.now() - t * DURATION;
    let raf;
    const tick = now => {
      const p = (now - start) / DURATION;
      if (p >= 1) { go(1); return; }
      setT(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, paused, go]);

  useEffect(() => { if (i === WRAPPED.length - 1) bigBurst(); }, [i]);
  useEffect(() => {
    const k = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [go, onClose]);

  const s = WRAPPED[i];
  return (
    <motion.div className="wrapped" role="dialog" aria-label="22 to 23 Wrapped" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ '--h': s.hue }}>
      <div className="wr-bars">
        {WRAPPED.map((_, k) => <span key={k}><i style={{ transform: `scaleX(${k < i ? 1 : k === i ? t : 0})` }} /></span>)}
      </div>
      <div className="wr-top">
        <span><Sparkles size={14} /> Wrapped · {i + 1}/{WRAPPED.length}</span>
        <div>
          <button className="icon-btn" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play' : 'Pause'}>{paused ? <Play size={18} /> : <Pause size={18} />}</button>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} className="wr-slide" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
          <div className="wr-photo"><img src={s.photo} alt="" /></div>
          <motion.small className="wr-kicker" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}>{s.kicker}</motion.small>
          <motion.b className="wr-big" initial={{ y: 40, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ delay: 0.3, type: 'spring', stiffness: 160, damping: 14 }}>{fillAge(s.big, KEEPSAKE)}</motion.b>
          <motion.p className="wr-text" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>{s.text}</motion.p>
        </motion.div>
      </AnimatePresence>
      <button className="wr-tap left" onClick={() => go(-1)} aria-label="Previous" />
      <button className="wr-tap right" onClick={() => go(1)} aria-label="Next" />
    </motion.div>
  );
}

export default function Wrapped() {
  const c = KEEPSAKE;
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <Section id="wrapped">
      <SectionHead eyebrow="Year in review" title={`Your *${c.prev} → ${c.age}* Wrapped`} sub="Six slides about the year you just had. Tap the sides to move between them." />
      <Reveal>
        <button className="wr-card" onClick={() => setOpen(true)}>
          <div className="wr-card-stack">
            {WRAPPED.slice(0, 3).map((s, k) => <img key={k} src={s.photo} alt="" style={{ '--k': k }} />)}
          </div>
          <div className="wr-card-text">
            <small>{c.year - 1} · Chetana edition</small>
            <b>{c.prev} → {c.age}</b>
            <span className="btn primary sm"><Play size={15} /> Play your Wrapped</span>
          </div>
        </button>
      </Reveal>
      {createPortal(<AnimatePresence>{open && <Story onClose={close} />}</AnimatePresence>, document.body)}
    </Section>
  );
}
