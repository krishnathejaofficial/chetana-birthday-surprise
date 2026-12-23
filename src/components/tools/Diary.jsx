import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookHeart, Check, Lightbulb, PenLine, Search, Trash2 } from 'lucide-react';
import { DIARY_PROMPTS } from '../../data/corner';
import { useLocalStorage } from '../../hooks';
import { pick } from '../../lib/utils';
import { useToast } from '../Toast';
import { Empty } from './shared';

const MOODS = [
  { id: 'Happy', color: '#f2c48d' }, { id: 'Calm', color: '#9de8c9' }, { id: 'Grateful', color: '#ff8fab' },
  { id: 'Excited', color: '#ffbf9d' }, { id: 'Tired', color: '#9fd6ff' }, { id: 'Low', color: '#d3b4ff' }
];

export default function Diary() {
  const [notes, setNotes] = useLocalStorage('diary', []);
  const [text, setText] = useState('');
  const [mood, setMood] = useState('');
  const [prompt, setPrompt] = useState(() => pick(DIARY_PROMPTS, -1));
  const [q, setQ] = useState('');
  const [armed, setArmed] = useState(false);
  const timer = useRef();
  const toast = useToast();
  const list = Array.isArray(notes) ? notes : [];
  useEffect(() => () => clearTimeout(timer.current), []);

  const save = () => {
    if (!text.trim()) return toast('Write something first', PenLine);
    setNotes([...list, {
      id: Date.now(), mood,
      date: new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      text: text.trim()
    }]);
    setText(''); setMood(''); setPrompt(p => pick(DIARY_PROMPTS, p));
    toast('Saved to your diary', Check);
  };
  const clearAll = () => {
    if (!list.length) return toast('Nothing to clear', BookHeart);
    if (!armed) { setArmed(true); timer.current = setTimeout(() => setArmed(false), 3000); return; }
    clearTimeout(timer.current); setArmed(false); setNotes(null); toast('Diary cleared', Trash2);
  };

  const recent = list.slice(-30);
  const moodCounts = MOODS.map(m => ({ ...m, n: recent.filter(n => n.mood === m.id).length })).filter(m => m.n);
  const moodTotal = moodCounts.reduce((a, m) => a + m.n, 0);
  const shown = list.map((n, i) => ({ ...n, i })).reverse().filter(n => !q || n.text.toLowerCase().includes(q.toLowerCase()) || (n.mood || '').toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <button className="prompt-card" onClick={() => setPrompt(p => pick(DIARY_PROMPTS, p))}>
        <Lightbulb size={16} />
        <span><small>Today’s prompt · tap for another</small>{DIARY_PROMPTS[prompt]}</span>
      </button>
      <div className="mood-row">
        {MOODS.map(m => (
          <button key={m.id} className={`mood${mood === m.id ? ' on' : ''}`} style={{ '--c': m.color }} onClick={() => setMood(mood === m.id ? '' : m.id)}>
            <i />{m.id}
          </button>
        ))}
      </div>
      <textarea className="input" rows={5} value={text} onChange={e => setText(e.target.value)} placeholder="Dear diary, today..." />
      <div className="row mt-sm">
        <button className="btn primary" onClick={save}><PenLine size={18} />Save entry</button>
        <button className={`btn ghost fit${armed ? ' danger' : ''}`} onClick={clearAll}><Trash2 size={18} />{armed ? 'Tap to confirm' : 'Clear all'}</button>
      </div>

      {moodTotal > 0 && <>
        <div className="mini-head">Your recent moods</div>
        <div className="stack big">{moodCounts.map(m => <motion.i key={m.id} initial={{ width: 0 }} animate={{ width: `${(m.n / moodTotal) * 100}%` }} style={{ background: m.color }} />)}</div>
        <div className="legend left">{moodCounts.map(m => <span key={m.id}><span className="dot" style={{ background: m.color }} />{m.id} {m.n}</span>)}</div>
      </>}

      <div className="mini-head">Your entries ({list.length})</div>
      {list.length > 3 && (
        <div className="search-box sm"><Search size={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search your diary…" /></div>
      )}
      {!shown.length && <Empty icon={BookHeart}>{list.length ? 'No entries match.' : 'No entries yet. Your first page is waiting.'}</Empty>}
      <AnimatePresence initial={false}>
        {shown.map(n => {
          const m = MOODS.find(x => x.id === n.mood);
          return (
            <motion.div key={n.id ?? `${n.date}-${n.i}`} className="entry" layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -60 }} style={m ? { borderLeft: `3px solid ${m.color}` } : undefined}>
              <div className="entry-top">
                <small>{n.date}{n.mood ? ` · ${n.mood}` : ''}</small>
                <button className="del" onClick={() => setNotes(list.filter((_, j) => j !== n.i))} aria-label="Delete"><Trash2 size={15} /></button>
              </div>
              <p>{n.text}</p>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </>
  );
}
