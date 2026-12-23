import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Infinity as InfinityIcon, RefreshCw, Star } from 'lucide-react';
import { REASONS } from '../data/content';
import { burst, pad, vibrate } from '../lib/utils';
import { Reveal, Section, SectionHead } from './ui';

/** Swipeable card deck. Main page: "Things I admire about you". */
export default function Reasons({ items = REASONS, id = 'admire' }) {
  const REASONS_ = items;
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const total = REASONS_.length;

  const next = (d = 1) => {
    if (i >= total) return;
    setDir(d); vibrate(8);
    const n = i + 1; setI(n);
    if (n === total) burst({ particleCount: 90 });
  };
  const prev = () => { if (i > 0) { setDir(-1); setI(i - 1); } };

  return (
    <Section id={id}>
      <SectionHead eyebrow="Hats off" title="Things I *admire* about you" sub="Swipe the card, or tap it, to reveal the next one." />
      <Reveal className="deck no-tap">
        {/* back cards */}
        {[2, 1].map(k => i + k <= total && (
          <div key={`b${k}`} className="rcard back" style={{ '--k': k }} />
        ))}
        <AnimatePresence custom={dir} initial={false}>
          {i < total ? (
            <motion.div
              key={i}
              className="rcard"
              custom={dir}
              initial={{ scale: 0.95, y: 14, opacity: 0.6 }}
              animate={{ scale: 1, y: 0, opacity: 1, x: 0, rotate: 0 }}
              variants={{ out: d => ({ x: d * 420, rotate: d * 22, opacity: 0, transition: { duration: 0.4 } }) }}
              exit="out"
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              drag="x"
              dragSnapToOrigin
              whileDrag={{ scale: 1.03 }}
              onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 500) next(Math.sign(info.offset.x) || 1); }}
              onTap={() => next(1)}
            >
              <Star className="heart" size={22} fill="currentColor" strokeWidth={0} />
              <div className="num">{pad(i + 1)}</div>
              <div className="of">{i + 1} of {total}</div>
              <p>{REASONS_[i]}</p>
            </motion.div>
          ) : (
            <motion.div key="final" className="rcard final" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <InfinityIcon size={36} className="gold" />
              <p>And many more. Never stop being you.</p>
              <button className="btn primary sm" onClick={() => { setDir(1); setI(0); }}><RefreshCw size={16} />Read them again</button>
            </motion.div>
          )}
        </AnimatePresence>
      </Reveal>
      <div className="deck-ctrl">
        <button className="icon-btn" onClick={prev} aria-label="Previous"><ChevronLeft size={20} /></button>
        <div className="progress"><motion.i animate={{ width: `${(i / total) * 100}%` }} /></div>
        <button className="icon-btn" onClick={() => next(1)} aria-label="Next"><ChevronRight size={20} /></button>
      </div>
    </Section>
  );
}
