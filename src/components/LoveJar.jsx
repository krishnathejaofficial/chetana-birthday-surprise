import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Quote, RefreshCw } from 'lucide-react';
import { FRIEND_NOTES, QUOTES } from '../data/content';
import { pad, pick, vibrate } from '../lib/utils';
import { Reveal, Section, SectionHead } from './ui';

const NOTE_COLORS = ['#ff8fab', '#ffd6e0', '#f2c48d', '#ffb3c6', '#ffc9a8'];

const VARIANTS = {
  friend: { id: 'notes', notes: FRIEND_NOTES, eyebrow: 'Little notes', title: 'A jar full of *good vibes*', label: 'good vibes' },
  love: { id: 'messages', notes: QUOTES, eyebrow: 'Old notes', title: 'A jar full of *whispers*', label: 'old notes' }
};

/** A glass jar of folded notes. Tap it to pull out a message. */
export default function LoveJar({ variant = 'friend' }) {
  const V = VARIANTS[variant];
  const QUOTES = V.notes;
  const [idx, setIdx] = useState(null);
  const [shake, setShake] = useState(0);

  const draw = () => {
    vibrate(10);
    setShake(s => s + 1);
    setIdx(i => pick(QUOTES, i));
  };

  return (
    <Section id={V.id}>
      <SectionHead eyebrow={V.eyebrow} title={V.title} sub="Tap the jar to pull out a little note." />
      <Reveal className="jar-wrap no-tap">
        <motion.button
          className="jar"
          onClick={draw}
          key={shake}
          animate={shake ? { rotate: [0, -8, 7, -5, 3, 0] } : {}}
          transition={{ duration: 0.6 }}
          aria-label="Pull a note from the jar"
        >
          <span className="jar-lid" />
          <span className="jar-neck" />
          <span className="jar-body">
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} className="jar-note" style={{
                left: `${8 + ((i * 41) % 78)}%`, bottom: `${6 + Math.floor(i / 4) * 15 + ((i * 13) % 8)}%`,
                background: NOTE_COLORS[i % NOTE_COLORS.length], transform: `rotate(${(i * 47) % 70 - 35}deg)`
              }} />
            ))}
            <span className="jar-shine" />
            <span className="jar-label script">{V.label}</span>
          </span>
        </motion.button>
      </Reveal>

      <AnimatePresence mode="wait">
        {idx !== null && (
          <motion.div
            key={idx}
            className="card glow quote-card"
            initial={{ opacity: 0, y: -60, scale: 0.6, rotate: -6 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          >
            <Quote className="qmark" size={36} fill="currentColor" strokeWidth={0} />
            <p className="quote-text">“{QUOTES[idx]}”</p>
            <div className="quote-foot">
              <small>Note {pad(idx + 1)} of {QUOTES.length}</small>
              <button className="btn ghost sm" onClick={draw}><RefreshCw size={15} />Another one</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}
