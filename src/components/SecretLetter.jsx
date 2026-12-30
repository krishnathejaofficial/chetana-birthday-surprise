import { useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { Heart, Lock, LockOpen } from 'lucide-react';
import { LETTER, PERSON } from '../data/content';
import { useLocalStorage } from '../hooks';
import { burst } from '../lib/utils';
import { useToast } from './Toast';
import { Reveal, Section, SectionHead } from './ui';

export default function SecretLetter() {
  const [unlocked, setUnlocked] = useLocalStorage('letterUnlocked', false);
  const [justOpened, setJustOpened] = useState(false);
  const [pass, setPass] = useState('');
  const shake = useAnimationControls();
  const toast = useToast();

  const tryUnlock = () => {
    const p = pass.trim().toLowerCase().replace(/\s+/g, '');
    if (LETTER.passwords.includes(p)) {
      setPass(''); setJustOpened(true); setUnlocked(true);
      burst({ particleCount: 140 });
      toast('Unlocked. Read slowly, my love', LockOpen);
    } else {
      shake.start({ x: [0, -10, 10, -8, 8, 0], transition: { duration: 0.45 } });
      toast('Not quite. Try the one that feels personal', Lock);
    }
  };

  return (
    <Section id="letter">
      <SectionHead eyebrow="Secret letter" title="Words only *you* can open" />
      <AnimatePresence mode="wait">
        {!unlocked ? (
          <Reveal key="lock">
            <motion.div className="card glow lock-card" animate={shake} exit={{ opacity: 0, scale: 0.95 }}>
              <motion.div className="lock-ico" animate={{ rotate: [0, -6, 6, 0] }} transition={{ repeat: Infinity, repeatDelay: 3, duration: 0.6 }}>
                <Lock size={30} />
              </motion.div>
              <h3>Sealed with love</h3>
              <p>The key is a name only I call you.</p>
              <form onSubmit={e => { e.preventDefault(); tryUnlock(); }}>
                <input className="input" type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder={LETTER.hint} autoComplete="off" />
                <button className="btn primary block mt-sm" type="submit"><LockOpen size={18} />Unlock my letter</button>
              </form>
            </motion.div>
          </Reveal>
        ) : (
          <motion.article
            key="paper"
            className="paper"
            initial={{ opacity: 0, rotateX: -25, y: 30 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="stamp"><Heart size={20} fill="currentColor" strokeWidth={0} /></div>
            {LETTER.date && <div className="letter-date"><small>{LETTER.dateNote}</small>{LETTER.date}</div>}
            <div className="greet">{LETTER.greeting}</div>
            {LETTER.paragraphs.map((t, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 14 }}
                {...(justOpened
                  ? { animate: { opacity: 1, y: 0 }, transition: { delay: 0.5 + i * 0.45, duration: 0.7 } }
                  : { whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.7 } })}
              >{t}</motion.p>
            ))}
            <div className="sign">
              <small>{LETTER.signOff}</small>
              <div className="script">{PERSON.from}</div>
              <b>{PERSON.fromFull}</b>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </Section>
  );
}
