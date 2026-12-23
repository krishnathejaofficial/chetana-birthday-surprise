import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift as GiftIcon } from 'lucide-react';
import { GIFT } from '../data/content';
import { bigBurst, vibrate } from '../lib/utils';
import { Section, SectionHead } from './ui';

export default function Gift() {
  const [open, setOpen] = useState(false);
  const openIt = () => { if (open) return; setOpen(true); vibrate([20, 40, 20]); bigBurst(); };

  return (
    <Section id="gift">
      <SectionHead eyebrow="A gift" title="A little something *for you*" sub={open ? 'Happy birthday!' : 'Tap the box to open it.'} center />
      <div className={`gift-stage no-tap${open ? ' open' : ''}`}>
        <div className="gift-rays" />
        <div className="gift-glow" />
        <motion.div
          className={`gift${open ? ' open' : ''}`}
          role="button"
          aria-label="Open the gift"
          onClick={openIt}
          whileTap={!open ? { scale: 0.94 } : undefined}
        >
          <div className="gift-body" />
          <div className="gift-lid"><div className="bow" /></div>
        </motion.div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="card glow gift-msg" initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.6, duration: 0.8 }}>
            {GIFT.lines.map((l, i) => (
              <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 + i * 0.5 }}>{l}</motion.p>
            ))}
            <motion.div className="final-line" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
              <GiftIcon size={18} />{GIFT.finalLine}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}
