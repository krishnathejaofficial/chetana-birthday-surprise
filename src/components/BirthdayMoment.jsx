import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PartyPopper } from 'lucide-react';
import { PERSON } from '../data/content';
import { useLocalStorage, useNow } from '../hooks';
import { chime, fireworks, flag, isBirthdayNow, isSameMonthDay, nextOccurrence, vibrate } from '../lib/utils';

/**
 * Midnight birthday mode.
 * - In the last 10 seconds before midnight on 31 Dec, a full-screen countdown appears.
 * - On 1 Jan (or with ?bday=1) a celebration overlay opens once per year, with fireworks.
 */
export default function BirthdayMoment({ ready }) {
  const now = useNow(250);
  const birth = PERSON.birthDate;
  const isBday = isBirthdayNow(now, birth);
  const next = nextOccurrence(birth, now);
  const left = next - now;
  const turning = (isSameMonthDay(now, birth) ? now.getFullYear() : next.getFullYear()) - birth.getFullYear();
  const counting = ready && !isBday && left <= 10_500;
  const [seen, setSeen] = useLocalStorage('bdayMomentSeen', null);
  const [open, setOpen] = useState(false);
  const fired = useRef(false);

  useEffect(() => {
    if (!ready || !isBday || fired.current) return;
    if (seen === now.getFullYear() && !flag('bday')) return;
    fired.current = true;
    setOpen(true);
    setSeen(now.getFullYear());
    chime(); vibrate([30, 60, 30]);
    fireworks(4500);
    const id = setInterval(() => fireworks(1800), 5000);
    const stop = setTimeout(() => clearInterval(id), 16000);
    return () => { clearInterval(id); clearTimeout(stop); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, isBday]);

  return (
    <AnimatePresence>
      {counting && (
        <motion.div key="cd" className="bm bm-count" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <small>Almost midnight</small>
          <AnimatePresence mode="popLayout">
            <motion.b key={Math.ceil(left / 1000)} initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}>
              {Math.max(1, Math.ceil(left / 1000))}
            </motion.b>
          </AnimatePresence>
          <span>until you turn {turning}</span>
        </motion.div>
      )}
      {open && (
        <motion.div key="bm" className="bm" role="dialog" aria-label="Happy birthday" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <div className="bm-rays" />
          <motion.small initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>{now.getHours() < 1 ? "It's midnight, it's 1 January" : "It's 1 January, it's your day"}</motion.small>
          <motion.b className="bm-num" initial={{ scale: 0.2, opacity: 0, rotate: -12 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ delay: 0.5, type: 'spring', stiffness: 120, damping: 10 }}>{turning}</motion.b>
          <motion.h2 initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1 }}>
            <span className="script">Happy Birthday</span>
            {PERSON.nickname}!
          </motion.h2>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>
            Wishing you the best year yet: great research, good people and that PhD admit.
          </motion.p>
          <motion.button className="btn primary" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2 }} onClick={() => setOpen(false)}>
            Let's celebrate <PartyPopper size={18} />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
