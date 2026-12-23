import { useState } from 'react';
import { Check, Copy, FileText, Lightbulb, PenLine, Plus, Trash2, UserCheck } from 'lucide-react';
import { LOR_TIPS, RESEARCH_OUTLINE, SOP_SECTIONS } from '../../data/phd';
import { useLocalStorage } from '../../hooks';
import { DAY, fmtDate, parseDate, startOfDay, uid } from '../../lib/utils';
import { useToast } from '../Toast';
import { Empty, Field, Note, ProgressBar, Tabs } from './shared';

const words = t => (t.trim() ? t.trim().split(/\s+/).length : 0);

function Sop() {
  const [drafts, setDrafts] = useLocalStorage('sopDrafts', {});
  const [limit, setLimit] = useLocalStorage('sopLimit', 1000);
  const toast = useToast();
  const total = SOP_SECTIONS.reduce((s, x) => s + words(drafts[x.id] || ''), 0);
  const full = SOP_SECTIONS.map(x => drafts[x.id] || '').filter(Boolean).join('\n\n');
  const copy = async () => { try { await navigator.clipboard.writeText(full); toast('SOP copied', Copy); } catch { toast('Could not copy', Copy); } };

  return (
    <>
      <div className="sop-head">
        <div className="grow">
          <b className="sop-words">{total}<small> / {limit} words</small></b>
          <ProgressBar value={total / limit} color={total > limit ? '#ff7b8f' : undefined} />
        </div>
        <div className="field sop-limit">
          <label htmlFor="sop-limit">Limit</label>
          <input id="sop-limit" className="input" type="number" value={limit} onChange={e => setLimit(parseInt(e.target.value) || 1000)} />
        </div>
      </div>
      {SOP_SECTIONS.map((s, i) => {
        const w = words(drafts[s.id] || '');
        return (
          <div className="sop-sec" key={s.id}>
            <div className="sop-sec-head">
              <span className="phase-num">{w >= s.words[0] ? <Check size={13} /> : i + 1}</span>
              <b className="grow">{s.title}</b>
              <small className={w > s.words[1] ? 'over' : ''}>{w} · aim {s.words[0]}–{s.words[1]}</small>
            </div>
            <ul className="sop-prompts">{s.prompts.map(p => <li key={p}><Lightbulb size={12} />{p}</li>)}</ul>
            <textarea className="input" rows={5} value={drafts[s.id] || ''} onChange={e => setDrafts({ ...drafts, [s.id]: e.target.value })} placeholder="Write freely here. Edit later." />
          </div>
        );
      })}
      <button className="btn primary block" onClick={copy} disabled={!full}><Copy size={16} />Copy full SOP</button>
      <Note>US programs often ask for a separate personal statement; UK and Europe often want a research proposal instead. Saved only on this phone.</Note>
    </>
  );
}

function ResearchStatement() {
  const [notes, setNotes] = useLocalStorage('researchOutline', {});
  const done = RESEARCH_OUTLINE.filter((_, i) => (notes[i] || '').trim()).length;
  return (
    <>
      <p className="tool-intro">For research proposals (UK, Germany, Switzerland, scholarships like DAAD and Swiss Excellence). Fill each point in a few lines.</p>
      <ProgressBar value={done / RESEARCH_OUTLINE.length} />
      {RESEARCH_OUTLINE.map((t, i) => (
        <div className="field" key={t}>
          <label htmlFor={`ro-${i}`}>{i + 1}. {t}</label>
          <textarea id={`ro-${i}`} className="input" rows={3} value={notes[i] || ''} onChange={e => setNotes({ ...notes, [i]: e.target.value })} />
        </div>
      ))}
      <Note>Typical length: 1–2 pages. Shape the final version together with the supervisor you are applying to.</Note>
    </>
  );
}

function Lor() {
  const [raw, setList] = useLocalStorage('lorPlanner', []);
  const list = Array.isArray(raw) ? raw : [];
  const [form, setForm] = useState({ name: '', role: '', asked: '', due: '' });
  const toast = useToast();
  const today = startOfDay(new Date());
  const steps = ['Asked', 'Sent CV + SOP + list', 'Reminder sent', 'Submitted', 'Thanked'];
  const add = () => {
    if (!form.name.trim()) return toast('Add the recommender\'s name', UserCheck);
    setList([...list, { id: uid(), ...form, steps: {} }]);
    setForm({ name: '', role: '', asked: '', due: '' });
  };
  const update = (id, patch) => setList(list.map(x => (x.id === id ? { ...x, ...patch } : x)));
  return (
    <>
      <div className="guide-block"><h5><Lightbulb size={15} />How to ask well</h5><ul className="tick-list">{LOR_TIPS.map(t => <li key={t}>{t}</li>)}</ul></div>
      <div className="mini-head">Add a recommender</div>
      <div className="row">
        <Field label="Name" id="lor-n" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Dr. …" />
        <Field label="Role" id="lor-r" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="CSIR supervisor" />
      </div>
      <div className="row">
        <Field label="Asked on" id="lor-a" type="date" value={form.asked} onChange={e => setForm({ ...form, asked: e.target.value })} />
        <Field label="First deadline" id="lor-d" type="date" value={form.due} onChange={e => setForm({ ...form, due: e.target.value })} />
      </div>
      <button className="btn primary block" onClick={add}><Plus size={18} />Add</button>
      <div className="mini-head">Recommenders</div>
      {!list.length && <Empty icon={UserCheck}>Usually three: your CSIR supervisor and two VIT faculty who know your work.</Empty>}
      {list.map(x => {
        const days = x.due ? Math.round((parseDate(x.due) - today) / DAY) : null;
        return (
          <div className="hub-card open" key={x.id}>
            <div className="hub-top static">
              <UserCheck size={18} className="hub-ico" />
              <div className="grow"><b>{x.name}</b><small>{x.role}{x.due ? ` · due ${fmtDate(parseDate(x.due))}` : ''}</small></div>
              {days !== null && <span className={`badge${days <= 7 ? ' warn' : ''}`}>{days < 0 ? 'past' : `${days}d`}</span>}
            </div>
            <div className="hub-body">
              {steps.map(s => (
                <button key={s} className={`check-row${x.steps?.[s] ? ' done' : ''}`} onClick={() => update(x.id, { steps: { ...x.steps, [s]: !x.steps?.[s] } })}>
                  <span className="box">{x.steps?.[s] && <Check size={13} strokeWidth={3} />}</span><span>{s}</span>
                </button>
              ))}
              <button className="btn ghost sm" onClick={() => setList(list.filter(y => y.id !== x.id))}><Trash2 size={15} />Remove</button>
            </div>
          </div>
        );
      })}
    </>
  );
}

const TABS = [
  { id: 'sop', label: 'SOP builder', icon: PenLine },
  { id: 'rs', label: 'Research proposal', icon: FileText },
  { id: 'lor', label: 'Recommendations', icon: UserCheck }
];

export default function Writing() {
  const [tab, setTab] = useState('sop');
  return (
    <>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'sop' && <Sop />}
      {tab === 'rs' && <ResearchStatement />}
      {tab === 'lor' && <Lor />}
    </>
  );
}
