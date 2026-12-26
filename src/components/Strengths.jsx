import { motion } from 'framer-motion';
import { Brain, Compass, GraduationCap, Lightbulb, MessagesSquare, Scale, Sparkles, Trophy } from 'lucide-react';
import { Section, SectionHead } from './ui';

const STRENGTHS = [
  { icon: Sparkles, color: '#d3b4ff', title: 'Truly talented', text: 'Good at more things than you give yourself credit for. Science, people, ideas.' },
  { icon: Trophy, color: '#f2c48d', title: 'Confident', text: 'A quiet, grounded confidence that comes from real preparation.' },
  { icon: Lightbulb, color: '#ff8fab', title: 'Sharp mind', text: 'You catch the detail everyone else misses, in the lab and in life.' },
  { icon: Scale, color: '#9de8c9', title: 'Great decision maker', text: 'Calm, clear and logical. When you decide something, it is thought through.' },
  { icon: Compass, color: '#9fd6ff', title: 'My best advisor', text: 'Your advice has been right more times than I can count. I still ask you first.' },
  { icon: Brain, color: '#ffbf9d', title: 'Memory power', text: 'Dates, details, protocols, what someone said months ago. You remember it all.' },
  { icon: MessagesSquare, color: '#8fd3ff', title: 'Great communicator', text: 'You explain complicated science so clearly that anyone can follow.' },
  { icon: GraduationCap, color: '#ffd27f', title: 'Academically strong', text: 'VIT Vellore, CSIR Hyderabad, and a PhD abroad next. Earned, every step.' }
];

export default function Strengths() {
  return (
    <Section id="strengths">
      <SectionHead eyebrow="Why you will go far" title="Talented, confident and *sharp*" sub="Not flattery, just facts. Anyone who has worked with you knows it." />
      <motion.div className="str-hero" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
        <img src="/images/her-05.jpg" alt="Chetana in a black blazer" style={{ objectPosition: '50% 30%' }} />
        <div className="str-hero-txt">
          <small>Future scientist</small>
          <b>Dr. Chetana Aashrita</b>
          <span>VIT Vellore · CSIR Hyderabad · PhD abroad next</span>
        </div>
      </motion.div>
      <div className="str-grid">
        {STRENGTHS.map((s, i) => (
          <motion.div key={s.title} className="str-card" style={{ '--c': s.color }} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 2) * 0.1, duration: 0.6 }}>
            <s.icon size={20} />
            <b>{s.title}</b>
            <p>{s.text}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
