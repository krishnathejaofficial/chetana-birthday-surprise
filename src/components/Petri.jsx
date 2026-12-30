import { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FlaskConical, X } from 'lucide-react';
import { PETRI_WISHES } from '../data/science';
import { useLocalStorage } from '../hooks';
import { burst, celebration, fillAge, vibrate } from '../lib/utils';
import { PERSON } from '../data/content';
import { Section, SectionHead } from './ui';

const COLORS = ['#ff8fab', '#f2c48d', '#9ad7ff', '#b9f5c8', '#d7b8ff', '#ffd6e0'];
// Positions inside the dish (polar, deterministic).
const COLONIES = PETRI_WISHES.map((_, i) => {
  const a = i * 2.399963 + 0.4; // golden angle spread
  const r = 14 + Math.sqrt((i + 0.6) / PETRI_WISHES.length) * 26;
  return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r, s: 30 + ((i * 37) % 22), c: COLORS[i % COLORS.length] };
});

export default function Petri() {
  const [seen, setSeen] = useLocalStorage('petriSeen', []);
  const [open, setOpen] = useState(null);

  const tap = (i, e) => {
    vibrate(10);
    setOpen(i);
    if (!seen.includes(i)) {
      const next = [...seen, i];
      setSeen(next);
      if (next.length === PETRI_WISHES.length) {
        const r = e.currentTarget.getBoundingClientRect();
        burst({ origin: { x: (r.left + r.width / 2) / innerWidth, y: r.top / innerHeight } });
      }
    }
  };

  return (
    <Section id="petri">
      <SectionHead eyebrow="Culture of wishes" title="A petri dish of *wishes*" sub="Twelve colonies grew overnight. Tap each one to study it." center />
      <div className="petri-wrap no-tap">
        <div className="petri">
          <div className="petri-agar" />
          {COLONIES.map((c, i) => (
            <motion.button
              key={i}
              className={`colony${seen.includes(i) ? ' seen' : ''}`}
              style={{ left: `${c.x}%`, top: `${c.y}%`, width: c.s, height: c.s, '--c': c.c }}
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ delay: 0.25 + i * 0.16, type: 'spring', stiffness: 90, damping: 9 }}
              onClick={e => tap(i, e)}
              aria-label={`Colony ${i + 1}`}
            />
          ))}
          <span className="petri-label">Chetana · 01/01 · 37°C</span>
        </div>
        <p className="petri-count"><FlaskConical size={15} />{seen.length}/{PETRI_WISHES.length} colonies studied</p>
      </div>

      {createPortal(
      <AnimatePresence>
        {open !== null && (
          <motion.div className="petri-pop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.div className="petri-card card" initial={{ scale: 0.6, y: 40 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8, opacity: 0 }} onClick={e => e.stopPropagation()} style={{ '--c': COLONIES[open].c }}>
              <button className="icon-btn close" onClick={() => setOpen(null)} aria-label="Close"><X size={16} /></button>
              <span className="petri-dot" />
              <small>Colony #{String(open + 1).padStart(2, '0')} · Observation</small>
              <p>{fillAge(PETRI_WISHES[open], celebration(PERSON.birthDate))}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
        document.body
      )}
    </Section>
  );
}
