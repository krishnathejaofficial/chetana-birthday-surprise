import { motion } from 'framer-motion';
import { NOTEBOOK } from '../data/science';
import { PERSON } from '../data/content';
import { celebration, fillAge } from '../lib/utils';
import { Section, SectionHead } from './ui';

export default function LabNotebook() {
  const c = celebration(PERSON.birthDate);
  const f = s => fillAge(s, c);
  return (
    <Section id="lab">
      <SectionHead eyebrow="Lab notebook" title={`Experiment *log*, page ${c.age}`} sub="Recorded carefully, as every good scientist does." />
      <motion.article
        className="notebook"
        initial={{ opacity: 0, rotate: -2, y: 30 }}
        whileInView={{ opacity: 1, rotate: -0.6, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="nb-head">
          <h3>{f(NOTEBOOK.title)}</h3>
          <div className="nb-meta">
            <span><small>Date</small>{f(NOTEBOOK.date)}</span>
            <span><small>Researcher</small>{NOTEBOOK.researcher}</span>
            <span><small>Lab</small>{NOTEBOOK.location}</span>
          </div>
        </div>
        {NOTEBOOK.rows.map(([k, v], i) => (
          <motion.div
            key={k}
            className="nb-row"
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 + i * 0.12 }}
          >
            <b>{k}:</b> <span>{f(v)}</span>
          </motion.div>
        ))}
        <motion.div
          className="nb-stamp"
          initial={{ opacity: 0, scale: 2.4, rotate: -30 }}
          whileInView={{ opacity: 0.92, scale: 1, rotate: -12 }}
          viewport={{ once: true, amount: 1 }}
          transition={{ delay: 0.9, type: 'spring', stiffness: 260, damping: 16 }}
        >
          <span>{f(NOTEBOOK.stamp[0])}</span>
          <b>{f(NOTEBOOK.stamp[1])}</b>
          <span>Verified ✓</span>
        </motion.div>
        <div className="nb-sign">Signed, Krishna <small>(witness)</small></div>
      </motion.article>
    </Section>
  );
}
