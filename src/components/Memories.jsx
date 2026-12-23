import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Cake, Check, LockKeyhole, X } from 'lucide-react';
import { useScrollLock } from '../hooks';
import UsStory from './UsStory';
import Journey from './Journey';
import LoveJar from './LoveJar';
import SecretLetter from './SecretLetter';
import Dreams from './Dreams';
import GiftBox from './GiftBox';
import RadhaKrishna from './RadhaKrishna';
import { Divider, Reveal, Section } from './ui';

/** Disclaimer shown every time before the private memories open. Nothing opens until she agrees. */
export function MemoryGate({ open, onClose, onEnter }) {
  const [ok, setOk] = useState(false);
  const closeBtn = useRef(null);
  useScrollLock(open);

  useEffect(() => {
    if (!open) { setOk(false); return; }
    closeBtn.current?.focus();
    const k = e => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="gate-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className="gate"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gate-title"
            onClick={e => e.stopPropagation()}
            initial={{ y: 40, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          >
            <button ref={closeBtn} className="icon-btn gate-x" onClick={onClose} aria-label="Close"><X size={20} /></button>
            <div className="gate-icon"><LockKeyhole size={26} /></div>
            <span className="eyebrow">Before you open this</span>
            <h3 id="gate-title">A box of old memories</h3>
            <p>This part holds photos, notes and a letter from the time we were together. They are kept here, separately, only because they are a part of your story too.</p>
            <ul className="gate-points">
              <li><Check size={15} />I fully respect your decision and your space.</li>
              <li><Check size={15} />Nothing here asks anything of you. No expectations.</li>
              <li><Check size={15} />Open it only if you want to, and leave any time.</li>
            </ul>
            <label className={`gate-check${ok ? ' on' : ''}`}>
              <input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} />
              <span className="box"><Check size={14} strokeWidth={3} /></span>
              I understand, and I would like to see them
            </label>
            <div className="gate-btns">
              <button className="btn ghost" onClick={onClose}>Not now</button>
              <button className="btn primary" disabled={!ok} onClick={onEnter}>Open memories</button>
            </div>
            <small>Choosing “Not now” is completely okay. The rest of this site is simply a birthday wish from a friend.</small>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Quiet entry card on the main page. */
export function MemoryBox({ onOpen }) {
  return (
    <Section id="memorybox">
      <Reveal className="memory-box no-tap">
        <div className="mb-icon"><LockKeyhole size={22} /></div>
        <div className="mb-text">
          <b>A box of old memories</b>
          <span>Kept aside, separately. Open it only if you ever want to.</span>
        </div>
        <button className="btn ghost sm" onClick={onOpen}>Open</button>
      </Reveal>
    </Section>
  );
}

/** The private memories page, shown instead of the birthday page after the gate. */
export default function Memories({ onExit }) {
  return (
    <main className="app vault">
      <section className="section vault-hero">
        <motion.div className="vault-hero-in" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
          <div className="gate-icon"><LockKeyhole size={24} /></div>
          <span className="eyebrow">Kept with care</span>
          <h1 className="vault-title">Old <em>memories</em></h1>
          <p>A chapter we shared, kept safely in its own corner. Look as much or as little as you like.</p>
          <button className="btn ghost sm" onClick={onExit}><ArrowLeft size={16} />Back to the birthday</button>
        </motion.div>
      </section>
      <UsStory />
      <Divider />
      <Journey />
      <GiftBox />
      <LoveJar variant="love" />
      <Divider />
      <SecretLetter />
      <RadhaKrishna />
      <Dreams />
      <footer className="footer vault-foot">
        <span className="script">Thank you, for everything</span>
        <p>Wishing you a beautiful year ahead.</p>
        <button className="btn primary" onClick={onExit}><Cake size={18} />Back to the birthday</button>
      </footer>
      <motion.button className="vault-back" onClick={onExit} initial={{ y: 80 }} animate={{ y: 0 }} transition={{ delay: 0.6, type: 'spring', stiffness: 200, damping: 24 }}>
        <ArrowLeft size={16} />Birthday page
      </motion.button>
    </main>
  );
}
