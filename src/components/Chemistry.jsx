import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Atom } from 'lucide-react';
import { ELEMENTS } from '../data/science';
import { vibrate } from '../lib/utils';
import { Reveal, Section, SectionHead } from './ui';

export default function Chemistry() {
  const [flipped, setFlipped] = useState({});
  const [sel, setSel] = useState(null);
  const total = ELEMENTS.reduce((s, e) => s + e.mass, 0);
  const flip = i => { vibrate(8); setFlipped(f => ({ ...f, [i]: !f[i] })); setSel(i); };

  return (
    <Section id="chemistry">
      <SectionHead eyebrow="Periodic table" title="Your name, in *chemistry*" sub="Turns out you are literally made of elements. Tap a tile to see why each one fits." />
      <div className="ptable no-tap">
        {ELEMENTS.map((e, i) => (
          <motion.button
            key={e.sym}
            className={`el${flipped[i] ? ' flip' : ''}`}
            style={{ '--c': e.color }}
            onClick={() => flip(i)}
            initial={{ opacity: 0, y: 30, rotateX: -40 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.12, duration: 0.6 }}
            aria-label={`${e.name}: ${e.fact}`}
          >
            <span className="el-in">
              <span className="el-face front">
                <small className="el-num">{e.num}</small>
                <b className="el-sym">{e.sym}</b>
                <span className="el-name">{e.name}</span>
                <small className="el-mass">{e.mass}</small>
              </span>
              <span className="el-face back"><small className="el-num">{e.sym}</small><b className="el-word">{e.word}</b></span>
            </span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {sel !== null && (
          <motion.div key={sel} className="el-fact" style={{ '--c': ELEMENTS[sel].color }} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
            <b>{ELEMENTS[sel].name}</b> {ELEMENTS[sel].fact}
          </motion.div>
        )}
      </AnimatePresence>
      <Reveal className="formula card">
        <div className="formula-word">
          {ELEMENTS.map(e => <span key={e.sym} style={{ color: e.color }}>{e.sym}</span>)}
        </div>
        <p><Atom size={15} />Molar mass ≈ <b>{total.toFixed(2)} g/mol</b></p>
        <small>Rare element. Highly stable. Reacts with everything in the best way.</small>
      </Reveal>
    </Section>
  );
}
