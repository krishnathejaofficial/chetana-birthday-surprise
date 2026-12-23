import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { House, Infinity as InfinityIcon, MessageCircleHeart, ShieldCheck, Sparkles, Sprout } from 'lucide-react';
import { TIMELINE } from '../data/content';
import { pad } from '../lib/utils';
import { Section, SectionHead } from './ui';

const ICONS = { sparkles: Sparkles, chat: MessageCircleHeart, shield: ShieldCheck, infinity: InfinityIcon, sprout: Sprout, home: House };

export default function Journey() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <Section id="journey">
      <SectionHead eyebrow="Our journey" title="The story of *us*" sub="How the chapter unfolded, step by step." />
      <div className="timeline" ref={ref}>
        <div className="t-line"><motion.i style={{ scaleY }} /></div>
        {TIMELINE.map((t, i) => {
          const Icon = ICONS[t.icon] || Sparkles;
          return (
            <motion.div
              className="t-item"
              key={t.title}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '0px 0px -60px 0px' }}
              transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <motion.div className="t-dot" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: 'spring', delay: 0.2 }}>
                <Icon size={14} />
              </motion.div>
              <div className="card">
                <div className="t-step">Chapter {pad(i + 1)}</div>
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </Section>
  );
}
