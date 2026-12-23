import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, GalleryHorizontal, LayoutGrid, X } from 'lucide-react';
import { PHOTOS } from '../data/content';
import { pad } from '../lib/utils';
import { useScrollLock } from '../hooks';
import { Reveal, Section, SectionHead } from './ui';

function Carousel({ onOpen }) {
  const track = useRef(null);
  const [active, setActive] = useState(0);

  const update = useCallback(() => {
    const el = track.current; if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0, bestD = Infinity;
    [...el.children].forEach((c, i) => {
      const center = c.offsetLeft + c.offsetWidth / 2;
      const dist = (center - mid) / el.clientWidth; // -1..1
      const a = Math.min(Math.abs(dist), 1);
      c.style.transform = `perspective(900px) rotateY(${-dist * 28}deg) scale(${1 - a * 0.14}) rotate(${(i % 2 ? 1 : -1) * 1.4}deg)`;
      c.style.opacity = String(1 - a * 0.45);
      if (Math.abs(center - mid) < bestD) { bestD = Math.abs(center - mid); best = i; }
    });
    setActive(best);
  }, []);

  useEffect(() => { update(); addEventListener('resize', update); return () => removeEventListener('resize', update); }, [update]);

  const go = i => {
    const el = track.current, c = el.children[i]; if (!c) return;
    el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' });
  };

  return (
    <>
      <div className="carousel no-tap" ref={track} onScroll={update}>
        {PHOTOS.map((p, i) => (
          <figure className="polaroid" key={p.src} onClick={() => (i === active ? onOpen(i) : go(i))}>
            <div className="ph"><img src={p.src} alt={p.caption} loading="lazy" /></div>
            <figcaption><span className="script">{p.caption}</span><small>{pad(i + 1)} / {pad(PHOTOS.length)}</small></figcaption>
          </figure>
        ))}
      </div>
      <div className="dots">
        {PHOTOS.map((_, i) => <button key={i} className={i === active ? 'on' : ''} onClick={() => go(i)} aria-label={`Photo ${i + 1}`} />)}
      </div>
    </>
  );
}

function Wall({ onOpen }) {
  return (
    <div className="wall">
      {PHOTOS.map((p, i) => (
        <motion.button
          key={p.src}
          className="wall-item"
          initial={{ opacity: 0, y: 30, scale: 0.9, rotate: 0 }}
          whileInView={{ opacity: 1, y: 0, scale: 1, rotate: ((i * 37) % 9) - 4 }}
          viewport={{ once: true }}
          transition={{ delay: (i % 3) * 0.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onOpen(i)}
        >
          <span className="pin" />
          <img src={p.src} alt={p.caption} loading="lazy" />
          <span className="script">{p.caption}</span>
        </motion.button>
      ))}
    </div>
  );
}

function Lightbox({ index, onClose, onNav }) {
  useScrollLock(index !== null);
  useEffect(() => {
    if (index === null) return;
    const k = e => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') onNav(1); if (e.key === 'ArrowLeft') onNav(-1); };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [index, onClose, onNav]);

  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={e => e.target === e.currentTarget && onClose()}>
          <div className="lb-top">
            <span className="lb-count">{index + 1} / {PHOTOS.length}</span>
            <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
          </div>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.figure
              key={index}
              className="lb-figure"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.3 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 60) onNav(info.offset.x < 0 ? 1 : -1); }}
            >
              <img src={PHOTOS[index].src} alt={PHOTOS[index].caption} draggable="false" />
              <figcaption className="script">{PHOTOS[index].caption}</figcaption>
            </motion.figure>
          </AnimatePresence>
          <div className="lb-nav">
            <button className="icon-btn" onClick={() => onNav(-1)} aria-label="Previous"><ChevronLeft size={20} /></button>
            <button className="icon-btn" onClick={() => onNav(1)} aria-label="Next"><ChevronRight size={20} /></button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Gallery() {
  const [view, setView] = useState('carousel');
  const [lb, setLb] = useState(null);
  const nav = useCallback(dir => setLb(i => (i + dir + PHOTOS.length) % PHOTOS.length), []);
  const close = useCallback(() => setLb(null), []);

  return (
    <Section id="memories">
      <SectionHead eyebrow="Festival of lights" title="Glowing like a *diya*" sub="A few of your brightest festive moments." />
      <Reveal className="seg seg-inline">
        <button className={view === 'carousel' ? 'on' : ''} onClick={() => setView('carousel')}><GalleryHorizontal size={16} />Carousel</button>
        <button className={view === 'wall' ? 'on' : ''} onClick={() => setView('wall')}><LayoutGrid size={16} />Polaroid wall</button>
      </Reveal>
      <Reveal>{view === 'carousel' ? <Carousel onOpen={setLb} /> : <Wall onOpen={setLb} />}</Reveal>
      <p className="swipe-hint"><ChevronLeft size={14} />Swipe, and tap a photo to see it full screen<ChevronRight size={14} /></p>
      <Lightbox index={lb} onClose={close} onNav={nav} />
    </Section>
  );
}
