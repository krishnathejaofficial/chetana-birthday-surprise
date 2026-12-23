import { motion } from 'framer-motion';
import { Calendar, Gem, Globe, Heart, Hourglass, Moon, Sparkles, Star, Wind } from 'lucide-react';
import { PERSON } from '../data/content';
import { DAY, diffYMD, fmt, pad } from '../lib/utils';
import { useNow } from '../hooks';
import { IconBox, Reveal, Section, SectionHead } from './ui';

const PLANETS = [
  ['Mercury', 0.2408, 'p-me'],
  ['Venus', 0.6152, 'p-ve'],
  ['Mars', 1.8808, 'p-ma'],
  ['Jupiter', 11.862, 'p-ju']
];

export default function LiveAge({ onOpenTool }) {
  const now = useNow(1000);
  const birth = PERSON.birthDate;
  const { y, m, d } = diffYMD(birth, now);
  const ms = now - birth, mins = ms / 6e4, days = ms / DAY;
  const earthYears = ms / (365.25 * DAY);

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

      <Reveal as="h3" className="sub-title"><Sparkles size={20} />The cosmic you</Reveal>
      <Reveal className="cosmic">
        <div className="cosmic-card"><Star size={24} /><b>Capricorn</b><span>Zodiac sign</span></div>
        <div className="cosmic-card"><Gem size={24} /><b>Garnet</b><span>Birthstone</span></div>
        <div className="cosmic-card"><Moon size={24} /><b>Goat</b><span>Chinese zodiac</span></div>
      </Reveal>

      <Reveal as="h3" className="sub-title"><Globe size={20} />Your age on other planets</Reveal>
      <Reveal className="planets">
        {PLANETS.map(([name, ratio, cls]) => (
          <div className="planet" key={name}>
            <i className={cls} />
            <div><b>{(earthYears / ratio).toFixed(ratio > 5 ? 2 : 1)}</b><span>{name} years</span></div>
          </div>
        ))}
      </Reveal>

      <Reveal>
        <motion.button className="btn ghost block mt" whileTap={{ scale: 0.97 }} onClick={() => onOpenTool('age')}>
          <Hourglass size={18} />Check anyone's age
        </motion.button>
      </Reveal>
    </Section>
  );
}
