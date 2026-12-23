import { motion } from 'framer-motion';
import { Brain, FlaskConical, Globe2, GraduationCap, MessagesSquare, Sparkles } from 'lucide-react';
import { Section, SectionHead } from './ui';

const STRENGTHS = [
  { icon: GraduationCap, color: '#f2c48d', title: 'Academically strong', text: 'Five years of Integrated M.Sc at VIT, and you make the hard parts look easy.' },
  { icon: Brain, color: '#ff8fab', title: 'Sharp mind', text: 'You catch the detail everyone else misses, in the lab and in life.' },
  { icon: MessagesSquare, color: '#9fd6ff', title: 'Great communicator', text: 'You explain complicated science so clearly that anyone can follow.' },
  { icon: Sparkles, color: '#d3b4ff', title: 'Truly talented', text: 'You are good at more things than you give yourself credit for.' },
  { icon: FlaskConical, color: '#9de8c9', title: 'Research-ready', text: 'A full year of real research at CSIR Hyderabad. That counts for a lot.' },
  { icon: Globe2, color: '#ffbf9d', title: 'Going global', text: 'A PhD abroad is not a maybe for you. It is a plan.' }
];

export default function Strengths() {
  return (
    <Section id="strengths">
      <SectionHead eyebrow="Why you will go far" title="Talented, sharp and *unstoppable*" sub="Not flattery, just facts. Anyone who has worked with you knows it." />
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
