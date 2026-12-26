import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Cake, House, Images, FlaskConical, LockKeyhole, Music, Pause, Sparkles } from 'lucide-react';
import { FLOATING_NOTES, MUSIC, PERSON } from '../data/content';
import { useActiveSection } from '../hooks';
import { yearsBetween } from '../lib/utils';

export function TopBar({ playing, onToggle }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(scrollY > 30);
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  return (
    <header className={`topbar${solid ? ' solid' : ''}`}>
      <div className="mono"><img className="mono-avatar" src="/icons/icon-192.png" alt="" width="30" height="30" />{PERSON.nickname} <Sparkles size={14} /></div>
      <button className={`music-btn${playing ? ' playing' : ''}`} onClick={onToggle} aria-label={playing ? 'Pause music' : 'Play music'}>
        <span className="disc"><Music size={14} /></span>
        <span className="eq"><i /><i /><i /><i /></span>
        <span className="music-title">{MUSIC.title}</span>
        {playing ? <Pause size={14} /> : null}
      </button>
    </header>
  );
}

const TABS = [
  { id: 'home', label: 'Home', icon: House, sections: ['home', 'age', 'wrapped', 'strengths'] },
  { id: 'memories', label: 'Photos', icon: Images, sections: ['memories', 'admire', 'chemistry', 'notes', 'match'] },
  { id: 'wish', label: 'Celebrate', icon: Cake, center: true, sections: ['wish', 'scratch', 'chat', 'openwhen', 'gift', 'coupons', 'wishes'] },
  { id: 'lab', label: 'Lab', icon: FlaskConical, sections: ['lab', 'microscope', 'petri', 'certificate', 'flight', 'corner'] },
  { id: 'vault', label: 'Memories', icon: LockKeyhole, sections: [], action: true }
];
const ALL = TABS.flatMap(t => t.sections);

export function TabBar({ visible, onOpenMemories }) {
  const active = useActiveSection(ALL);
  const current = TABS.find(t => t.sections.includes(active))?.id;
  return (
    <motion.nav className="tabbar" initial={false} animate={{ y: visible ? 0 : 120 }} transition={{ type: 'spring', stiffness: 200, damping: 26 }}>
      {TABS.map(t => (
        <a
          key={t.id}
          href={t.action ? undefined : `#${t.id}`}
          role={t.action ? 'button' : undefined}
          tabIndex={t.action ? 0 : undefined}
          onClick={t.action ? e => { e.preventDefault(); onOpenMemories?.(); } : undefined}
          onKeyDown={t.action ? e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenMemories?.(); } } : undefined}
          className={`tab${t.center ? ' center' : ''}${t.action ? ' locked' : ''}${current === t.id ? ' on' : ''}`}
        >
          {t.center
            ? <span className="bubble"><t.icon size={24} strokeWidth={2} /></span>
            : <t.icon size={22} strokeWidth={1.8} />}
          {t.label}
          {current === t.id && !t.center && <motion.span layoutId="tab-ind" className="tab-ind" />}
        </a>
      ))}
    </motion.nav>
  );
}

export function Marquee() {
  const items = [...FLOATING_NOTES, ...FLOATING_NOTES];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {items.map((n, i) => (
          <span key={i}>{n}<Sparkles size={12} /></span>
        ))}
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <span className="script">Happy Birthday, {PERSON.nickname}</span>
      <p>{yearsBetween(PERSON.friendsSince)} years of friendship and counting. From a friend who will always cheer for you, {PERSON.from.split(' ')[0]} <Sparkles size={13} className="inline-heart" /></p>
      <small>Tap anywhere on empty space for a little magic</small>
    </footer>
  );
}
