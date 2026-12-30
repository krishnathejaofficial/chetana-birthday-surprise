import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, PenLine, Quote, Send } from 'lucide-react';
import { WISHES } from '../data/content';
import { api, hasBackend } from '../lib/api';
import { Section, SectionHead } from './ui';

const TINTS = ['#ff8fab', '#f2c48d', '#9fd6ff', '#9de8c9', '#d3b4ff', '#ffbf9d'];

/** Wishes from friends and family: the ones in content.js plus approved ones from the Google Sheet. */
export default function Wishes() {
  const [remote, setRemote] = useState([]);
  const [form, setForm] = useState(false);
  const [f, setF] = useState({ name: '', relation: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const backend = hasBackend();

  useEffect(() => {
    if (!backend) return;
    api('wishes').then(r => r.ok && setRemote(r.wishes)).catch(() => {});
  }, [backend]);

  const all = [...WISHES, ...remote];
  if (all.length < 2 && !backend) return null;

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api('wish', f);
      setDone(r.message || r.error);
      if (r.ok) setF({ name: '', relation: '', text: '' });
    } catch { setDone('Could not send. Please try again.'); }
    finally { setBusy(false); }
  };

  return (
    <Section id="wishes">
      <SectionHead eyebrow="From the people who love you" title="A wall of *wishes*" sub={all.length ? `${all.length} message${all.length > 1 ? 's' : ''}, all for you.` : 'Share this page with friends and family. Their wishes will appear here.'} />
      {all.length > 0 && (
        <div className="wish-wall">
          {all.map((w, i) => (
            <motion.figure key={i} className="wish-note" style={{ '--c': TINTS[i % TINTS.length], '--r': `${((i * 37) % 7) - 3}deg` }}
              initial={{ opacity: 0, y: 24, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: ((i * 37) % 7) - 3 }} viewport={{ once: true }} transition={{ delay: (i % 2) * 0.08 }}>
              <Quote size={16} />
              <blockquote>{w.text}</blockquote>
              <figcaption><b>{w.from}</b>{w.relation && <span>{w.relation}</span>}</figcaption>
            </motion.figure>
          ))}
        </div>
      )}
      {backend && (
        <div className="wish-add">
          {!form ? (
            <button className="btn ghost block" onClick={() => setForm(true)}><PenLine size={17} />Leave a wish for Chetana</button>
          ) : (
            <AnimatePresence>
              <motion.form className="card wish-form" onSubmit={submit} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <input className="input" placeholder="Your name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} maxLength={60} required />
                <input className="input" placeholder="How you know her (optional)" value={f.relation} onChange={e => setF({ ...f, relation: e.target.value })} maxLength={60} />
                <textarea className="input" rows={3} placeholder="Your wish" value={f.text} onChange={e => setF({ ...f, text: e.target.value })} maxLength={600} required />
                <button className="btn primary block" disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : <Send size={17} />}Send wish</button>
                {done && <p className="wish-done">{done}</p>}
              </motion.form>
            </AnimatePresence>
          )}
        </div>
      )}
    </Section>
  );
}
