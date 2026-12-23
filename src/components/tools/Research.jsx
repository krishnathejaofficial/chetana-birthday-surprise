import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Check, ExternalLink, Lightbulb, Link2, Plus, Search, Trash2 } from 'lucide-react';
import { RESEARCH_LINKS } from '../../data/corner';
import { useLocalStorage } from '../../hooks';
import { uid } from '../../lib/utils';
import { useToast } from '../Toast';
import { Empty, Field, StatGrid, Tabs } from './shared';

const STATUS = [
  { id: 'to-read', label: 'To read', color: '#9fd6ff' },
  { id: 'reading', label: 'Reading', color: '#f2c48d' },
  { id: 'done', label: 'Done', color: '#7fdcae' }
];

function Papers() {
  const [papers, setPapers] = useLocalStorage('papers', []);
  const [form, setForm] = useState({ title: '', source: '', link: '', tag: '' });
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null);
  const toast = useToast();
  const list = Array.isArray(papers) ? papers : [];

  const add = () => {
    if (!form.title.trim()) return toast('Add the paper title', BookOpen);
    setPapers([{ id: uid(), ...form, title: form.title.trim(), status: 'to-read', notes: '', added: Date.now() }, ...list]);
    setForm({ title: '', source: '', link: '', tag: '' });
    toast('Added to your reading list', Check);
  };
  const update = (id, patch) => setPapers(list.map(p => (p.id === id ? { ...p, ...patch } : p)));
  const shown = list.filter(p => filter === 'all' || p.status === filter);
  const count = s => list.filter(p => p.status === s).length;

  return (
    <>
      <Field label="Paper title" id="p-title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. CRISPR-Cas9 genome editing in…" />
      <div className="row">
        <Field label="Journal / authors" id="p-src" value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} placeholder="Nature, 2025" />
        <Field label="Topic tag" id="p-tag" value={form.tag} onChange={e => setForm({ ...form, tag: e.target.value })} placeholder="Gene editing" />
      </div>
      <Field label="Link or DOI (optional)" id="p-link" value={form.link} onChange={e => setForm({ ...form, link: e.target.value })} placeholder="https://doi.org/…" />
      <button className="btn primary block" onClick={add}><Plus size={18} />Add paper</button>

      <div className="mini-head">Reading list</div>
      <StatGrid items={STATUS.map(s => ({ label: s.label, value: count(s.id), color: s.color }))} />
      <div className="chips mb mt-sm">
        {[{ id: 'all', label: `All (${list.length})` }, ...STATUS].map(s => (
          <button key={s.id} className={`chip${filter === s.id ? ' on' : ''}`} onClick={() => setFilter(s.id)}>{s.label}</button>
        ))}
      </div>
      {!shown.length && <Empty icon={BookOpen}>No papers here yet.</Empty>}
      <AnimatePresence initial={false}>
        {shown.map(p => {
          const st = STATUS.find(s => s.id === p.status) || STATUS[0];
          const href = p.link && (p.link.startsWith('http') ? p.link : `https://doi.org/${p.link}`);
          return (
            <motion.div key={p.id} layout className="paper-item" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -60 }}>
              <div className="paper-top" onClick={() => setOpen(open === p.id ? null : p.id)}>
                <span className="paper-dot" style={{ background: st.color }} />
                <div className="grow">
                  <b>{p.title}</b>
                  <small>{[p.source, p.tag].filter(Boolean).join(' · ') || 'Tap to add notes'}</small>
                </div>
              </div>
              {open === p.id && (
                <div className="paper-more">
                  <div className="chips">
                    {STATUS.map(s => (
                      <button key={s.id} className={`chip${p.status === s.id ? ' on' : ''}`} style={p.status === s.id ? { background: s.color, color: '#2a0914' } : undefined} onClick={() => update(p.id, { status: s.id })}>{s.label}</button>
                    ))}
                  </div>
                  <textarea className="input" rows={3} value={p.notes} onChange={e => update(p.id, { notes: e.target.value })} placeholder="Key findings, methods, questions…" />
                  <div className="row">
                    {href && <a className="btn ghost sm" href={href} target="_blank" rel="noreferrer"><ExternalLink size={15} />Open</a>}
                    <button className="btn ghost sm fit" onClick={() => setPapers(list.filter(x => x.id !== p.id))}><Trash2 size={15} />Remove</button>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </>
  );
}

function Explore() {
  const [q, setQ] = useState('');
  const enc = encodeURIComponent(q.trim());
  const searchable = RESEARCH_LINKS.filter(l => l.search);
  return (
    <>
      <div className="search-box">
        <Search size={18} />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search a topic, gene or protein…" />
      </div>
      {q.trim() && (
        <div className="chips mb">
          {searchable.map(l => (
            <a key={l.name} className="chip link-chip" href={l.search + enc} target="_blank" rel="noreferrer">{l.name}<ExternalLink size={12} /></a>
          ))}
        </div>
      )}
      <div className="mini-head">Favourite research tools</div>
      <div className="link-grid">
        {RESEARCH_LINKS.map(l => (
          <a key={l.name} className="link-card" href={l.url} target="_blank" rel="noreferrer">
            <Link2 size={16} />
            <b>{l.name}</b>
            <span>{l.desc}</span>
          </a>
        ))}
      </div>
    </>
  );
}

function Ideas() {
  const [ideas, setIdeas] = useLocalStorage('researchIdeas', []);
  const [text, setText] = useState('');
  const list = Array.isArray(ideas) ? ideas : [];
  const add = () => { if (!text.trim()) return; setIdeas([{ id: uid(), text: text.trim(), date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), star: false }, ...list]); setText(''); };
  return (
    <>
      <p className="tool-intro">Every great project starts as a small question. Keep yours here.</p>
      <textarea className="input" rows={3} value={text} onChange={e => setText(e.target.value)} placeholder="What if we could…" />
      <button className="btn primary block mt-sm" onClick={add}><Lightbulb size={18} />Save idea</button>
      <div className="mini-head">Your ideas ({list.length})</div>
      {!list.length && <Empty icon={Lightbulb}>No ideas yet. The first one is always the hardest.</Empty>}
      <AnimatePresence initial={false}>
        {list.map(i => (
          <motion.div key={i.id} layout className={`entry idea${i.star ? ' star' : ''}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -60 }}>
            <div className="entry-top">
              <small>{i.date}</small>
              <div className="row-mini">
                <button className="del" onClick={() => setIdeas(list.map(x => (x.id === i.id ? { ...x, star: !x.star } : x)))} aria-label="Star"><Lightbulb size={15} fill={i.star ? 'currentColor' : 'none'} /></button>
                <button className="del" onClick={() => setIdeas(list.filter(x => x.id !== i.id))} aria-label="Delete"><Trash2 size={15} /></button>
              </div>
            </div>
            <p>{i.text}</p>
          </motion.div>
        ))}
      </AnimatePresence>
    </>
  );
}

const TABS = [
  { id: 'papers', label: 'Reading list', icon: BookOpen },
  { id: 'explore', label: 'Explore', icon: Search },
  { id: 'ideas', label: 'Ideas', icon: Lightbulb }
];

export default function Research() {
  const [tab, setTab] = useState('papers');
  return (
    <>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'papers' && <Papers />}
      {tab === 'explore' && <Explore />}
      {tab === 'ideas' && <Ideas />}
    </>
  );
}
