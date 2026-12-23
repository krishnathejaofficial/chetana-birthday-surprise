import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles, Timer, Trophy } from 'lucide-react';
import { HER_PHOTOS } from '../data/content';
import { useLocalStorage } from '../hooks';
import { bigBurst, vibrate } from '../lib/utils';
import { Section, SectionHead } from './ui';

const deal = () => {
  const cards = [...HER_PHOTOS, ...HER_PHOTOS].map((p, i) => ({ id: i, key: p.src, src: p.src, pos: p.pos }));
  for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
  return cards;
};
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function MemoryMatch() {
  const [cards, setCards] = useState(deal);
  const [open, setOpen] = useState([]);
  const [done, setDone] = useState([]);
  const [moves, setMoves] = useState(0);
  const [start, setStart] = useState(null);
  const [secs, setSecs] = useState(0);
  const [best, setBest] = useLocalStorage('matchBest', null);
  const lock = useRef(false);
  const won = done.length === cards.length;

  useEffect(() => {
    if (!start || won) return;
    const id = setInterval(() => setSecs(Math.floor((Date.now() - start) / 1000)), 500);
    return () => clearInterval(id);
  }, [start, won]);

  const flip = c => {
    if (lock.current || open.includes(c.id) || done.includes(c.id)) return;
    if (!start) setStart(Date.now());
    vibrate(6);
    const next = [...open, c.id];
    setOpen(next);
    if (next.length < 2) return;
    setMoves(m => m + 1);
    const [a, b] = next.map(id => cards.find(x => x.id === id));
    lock.current = true;
    if (a.key === b.key) {
      setTimeout(() => {
        setDone(d => {
          const nd = [...d, a.id, b.id];
          if (nd.length === cards.length) {
            const t = Math.floor((Date.now() - start) / 1000);
            setSecs(t);
            const m = moves + 1;
            if (!best || m < best.moves || (m === best.moves && t < best.secs)) setBest({ moves: m, secs: t });
            setTimeout(bigBurst, 250);
          }
          return nd;
        });
        setOpen([]); lock.current = false; vibrate(18);
      }, 380);
    } else {
      setTimeout(() => { setOpen([]); lock.current = false; }, 850);
    }
  };

  const reset = () => { setCards(deal()); setOpen([]); setDone([]); setMoves(0); setStart(null); setSecs(0); lock.current = false; };

  return (
    <Section id="match">
      <SectionHead eyebrow="Mini game" title="Memory *match*" sub="Find all six pairs of your photos in as few moves as you can." />
      <div className="match-bar">
        <span><Sparkles size={14} />{moves} {moves === 1 ? 'move' : 'moves'}</span>
        <span><Timer size={14} />{mmss(secs)}</span>
        <span><Trophy size={14} />{best ? `${best.moves} · ${mmss(best.secs)}` : 'No best yet'}</span>
        <button className="icon-btn" onClick={reset} aria-label="New game"><RotateCcw size={16} /></button>
      </div>
      <div className="match-grid no-tap">
        {cards.map((c, i) => {
          const up = open.includes(c.id) || done.includes(c.id);
          return (
            <motion.button
              key={c.id}
              className={`mcard${up ? ' up' : ''}${done.includes(c.id) ? ' done' : ''}`}
              onClick={() => flip(c)}
              initial={{ opacity: 0, scale: 0.7 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              aria-label={up ? 'Photo card' : 'Hidden card'}
            >
              <span className="mcard-in">
                <span className="mface back"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6Z" /></svg></span>
                <span className="mface front"><img src={c.src} alt="" style={{ objectPosition: c.pos }} loading="lazy" /></span>
              </span>
            </motion.button>
          );
        })}
      </div>
      {won && (
        <motion.div className="match-win card glow" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Trophy size={22} />
          <div><b>Solved in {moves} moves, {mmss(secs)}</b><small>Sharp memory, just like in the lab.</small></div>
          <button className="btn primary sm fit" onClick={reset}>Again</button>
        </motion.div>
      )}
    </Section>
  );
}
