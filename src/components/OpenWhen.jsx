import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, CloudRain, FlaskConical, House, Mail, Moon, Plane, Rocket, Smile, X } from 'lucide-react';
import { OPEN_WHEN, PERSON } from '../data/content';
import { useLocalStorage, useScrollLock } from '../hooks';
import { Section, SectionHead } from './ui';

const ICONS = { rain: CloudRain, moon: Moon, rocket: Rocket, smile: Smile, flask: FlaskConical, book: BookOpen, plane: Plane, home: House };

export default function OpenWhen() {
  const [open, setOpen] = useState(null);
  const [read, setRead] = useLocalStorage('openWhenRead2', []);
  useScrollLock(open !== null);

  const show = i => { setOpen(i); if (!read.includes(i)) setRead([...read, i]); };
  const L = open !== null ? OPEN_WHEN[open] : null;

  return (
    <Section id="openwhen">
      <SectionHead eyebrow="Letters for later" title="Open when *you…*" sub="Little envelopes for the big and small moments ahead." />
      <div className="ow-grid">
        {OPEN_WHEN.map((o, i) => {
          const Icon = ICONS[o.icon] || Mail;
          return (
            <motion.button
              key={o.label}
              className={`ow${read.includes(i) ? ' read' : ''}`}
              style={{ '--c': o.color }}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 2) * 0.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => show(i)}
            >
              <span className="ow-flap" />
              <span className="ow-seal"><Icon size={16} /></span>
              <span className="ow-label"><small>Open when</small>{o.label}</span>
              {read.includes(i) && <span className="ow-read">Opened</span>}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {L && (
          <motion.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.article
              className="paper ow-paper"
              onClick={e => e.stopPropagation()}
              initial={{ y: 80, rotateX: -30, opacity: 0 }}
              animate={{ y: 0, rotateX: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 160, damping: 20 }}
            >
              <button className="paper-close" onClick={() => setOpen(null)} aria-label="Close"><X size={18} /></button>
              <div className="ow-head" style={{ color: L.color }}>{(() => { const I = ICONS[L.icon] || Mail; return <I size={22} />; })()}</div>
              <small className="ow-kicker">Open when {L.label}</small>
              <p>{L.body}</p>
              <div className="sign"><div className="script">{PERSON.from}</div></div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}
