import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { WISHES } from '../data/content';
import { Section, SectionHead } from './ui';

const TINTS = ['#ff8fab', '#f2c48d', '#9fd6ff', '#9de8c9', '#d3b4ff', '#ffbf9d'];

export default function Wishes() {
  if (WISHES.length < 2) return null;
  return (
    <Section id="wishes">
      <SectionHead eyebrow="From the people who love you" title="A wall of *wishes*" sub={`${WISHES.length} messages, all for you.`} />
      <div className="wish-wall">
        {WISHES.map((w, i) => (
          <motion.figure key={i} className="wish-note" style={{ '--c': TINTS[i % TINTS.length], '--r': `${((i * 37) % 7) - 3}deg` }}
            initial={{ opacity: 0, y: 24, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: ((i * 37) % 7) - 3 }} viewport={{ once: true }} transition={{ delay: (i % 2) * 0.08 }}>
            <Quote size={16} />
            <blockquote>{w.text}</blockquote>
            <figcaption><b>{w.from}</b>{w.relation && <span>{w.relation}</span>}</figcaption>
          </motion.figure>
        ))}
      </div>
    </Section>
  );
}
