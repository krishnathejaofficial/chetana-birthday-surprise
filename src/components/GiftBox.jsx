import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift } from 'lucide-react';
import { Section, SectionHead } from './ui';

// Positions are percentages of the photo. Names are what can be seen in the box.
const ITEMS = [
  { x: 18, y: 26, name: 'Blue flower claw clips' },
  { x: 46, y: 17, name: 'A little red gift pouch' },
  { x: 41, y: 34, name: 'A golden rose' },
  { x: 70, y: 37, name: 'Pearl hair clips' },
  { x: 35, y: 45, name: 'A satin scrunchie' },
  { x: 49, y: 53, name: 'A tiny wrapped box' },
  { x: 10, y: 43, name: 'Marvel goodies' },
  { x: 27, y: 59, name: 'Oil pastels, for the artist in you' },
  { x: 52, y: 69, name: 'Chocolate pebbles' },
  { x: 81, y: 55, name: 'A fluffy kitty' },
  { x: 68, y: 81, name: 'A pink kitty pouch' }
];

export default function GiftBox() {
  const [sel, setSel] = useState(null);
  const [seen, setSeen] = useState([]);
  const tap = i => { setSel(i); setSeen(s => (s.includes(i) ? s : [...s, i])); };
  return (
    <Section id="giftbox">
      <SectionHead eyebrow="Your 22nd birthday" title="The *surprise box*" sub="Twenty-three little gifts, numbered one by one and packed with care. Some are hiding at the bottom of the box. Tap the dots to see the ones on top." center />
      <motion.div className="giftbox" initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
        <img src="/images/gift-box.jpg" alt="The birthday gift box with numbered presents" />
        {ITEMS.map((it, i) => (
          <button key={it.name} className={`gb-dot${seen.includes(i) ? ' seen' : ''}${sel === i ? ' on' : ''}`} style={{ left: `${it.x}%`, top: `${it.y}%` }} onClick={() => tap(i)} aria-label={it.name} />
        ))}
        <AnimatePresence>
          {sel !== null && (
            <motion.div key={sel} className="gb-label" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <Gift size={15} />{ITEMS[sel].name}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <p className="gb-count">{seen.length}/{ITEMS.length} spotted on top · {23 - ITEMS.length} more tucked away underneath</p>
    </Section>
  );
}
