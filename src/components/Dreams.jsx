import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Heart, House, Infinity as InfinityIcon, PenLine, Plane, Send, Sprout } from 'lucide-react';
import { DREAMS } from '../data/content';
import { useLocalStorage } from '../hooks';
import { burst } from '../lib/utils';
import { useToast } from './Toast';
import { IconBox, Reveal, Section, SectionHead } from './ui';

const ICONS = { plane: Plane, home: House, sprout: Sprout, infinity: InfinityIcon };

export default function Dreams() {
  const [saved, setSaved] = useLocalStorage('futureDream', '');
  const [date, setDate] = useLocalStorage('futureDreamDate', null);
  const [text, setText] = useState(typeof saved === 'string' ? saved : '');
  const toast = useToast();

  const seal = () => {
    const msg = text.trim();
    if (!msg) return toast('Write something first', PenLine);
    const d = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    setSaved(msg); setDate(d);
    burst({ particleCount: 90 });
    toast('Saved for our future', Heart);
  };

  return (
    <Section id="dreams">
      <SectionHead eyebrow="Our future" title="Dreams for our *forever*" sub="Our best is yet to come." />
      <div className="dream-grid">
        {DREAMS.map((d, i) => (
          <motion.div
            className="dream" key={d.title}
            initial={{ opacity: 0, y: 24, rotate: i % 2 ? 2 : -2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
          >
            <IconBox icon={ICONS[d.icon] || Heart} className="soft" />
            <b>{d.title}</b><span>{d.text}</span>
          </motion.div>
        ))}
      </div>
      <Reveal className="card">
        <h3 className="sub-title flush"><Send size={20} />Time capsule</h3>
        <textarea className="input" rows={5} value={text} onChange={e => setText(e.target.value)} placeholder="Write a message to our future selves..." />
        <button className="btn primary block mt-sm" onClick={seal}><Heart size={18} />Seal it with love</button>
        {saved && date && <div className="capsule-status"><Check size={14} />Sealed on {date}</div>}
      </Reveal>
    </Section>
  );
}
