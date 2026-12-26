import { motion } from 'framer-motion';
import { Calendar, Globe, Heart, Hourglass, Wind } from 'lucide-react';
import { PERSON } from '../data/content';
import { DAY, diffYMD, fmt, pad } from '../lib/utils';
import { useNow } from '../hooks';
import { IconBox, Reveal, Section, SectionHead } from './ui';
import Cosmic from './Cosmic';


export default function LiveAge({ onOpenTool }) {
  const now = useNow(1000);
  const birth = PERSON.birthDate;
  const { y, m, d } = diffYMD(birth, now);
  const ms = now - birth, mins = ms / 6e4, days = ms / DAY;

  const tiles = [
    [y, 'Years', true], [m, 'Months'], [d, 'Days'],
    [pad(now.getHours()), 'Hours'], [pad(now.getMinutes()), 'Minutes'], [pad(now.getSeconds()), 'Seconds']
  ];
  const stats = [
    [Globe, 'Days on this planet', fmt(days)],
    [Calendar, 'Weeks of being wonderful', fmt(days / 7)],
    [Heart, 'Heartbeats (approx.)', fmt(mins * 70)],
    [Wind, 'Breaths taken (approx.)', fmt(mins * 16)]
  ];

  return (
    <Section id="age">
      <SectionHead eyebrow="Live, right now" title="Every *second* of you" sub="Born on 1 January 2004, and the world has been better every moment since." />

      <Reveal className="age-grid">
        {tiles.map(([v, l, hl]) => (
          <div className={`age-tile${hl ? ' hl' : ''}`} key={l}>
            <motion.b key={l === 'Seconds' ? v : l} initial={l === 'Seconds' ? { y: -8, opacity: 0.3 } : false} animate={{ y: 0, opacity: 1 }}>{v}</motion.b>
            <span>{l}</span>
          </div>
        ))}
      </Reveal>

      <Reveal className="card stat-list">
        {stats.map(([I, l, v]) => (
          <div className="stat-row" key={l}><IconBox icon={I} /><span className="lbl">{l}</span><span className="val">{v}</span></div>
        ))}
      </Reveal>

      <Cosmic />

      <Reveal>
        <motion.button className="btn ghost block mt" whileTap={{ scale: 0.97 }} onClick={() => onOpenTool('age')}>
          <Hourglass size={18} />Check anyone's age
        </motion.button>
      </Reveal>
    </Section>
  );
}
