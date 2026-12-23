import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, CalendarPlus, Check, ChevronDown, Copy, Mail, Plus, Send, Trash2, UserRound } from 'lucide-react';
import { openIcs } from '../../lib/ics';
import { APP_DOCS, OUTREACH_STATUS } from '../../data/phd';
import { PERSON } from '../../data/content';
import { useLocalStorage } from '../../hooks';
import { DAY, burst, fmtDate, parseDate, startOfDay, uid } from '../../lib/utils';
import { useToast } from '../Toast';
import { Empty, Field, Note, ProgressBar, StatGrid, Tabs } from './shared';

export { nextDeadline } from '../../lib/deadlines';

/* ---------------- Deadlines + documents ---------------- */
function Deadlines() {
  const [raw, setList] = useLocalStorage('phdDeadlines', []);
  const list = Array.isArray(raw) ? raw : [];
  const [form, setForm] = useState({ name: '', date: '', kind: 'Application' });
  const [open, setOpen] = useState(null);
  const toast = useToast();
  const today = startOfDay(new Date());

  const add = () => {
    if (!form.name.trim()) return toast('Add a name', CalendarClock);
    setList([...list, { id: uid(), name: form.name.trim(), date: form.date, kind: form.kind, docs: {}, notes: '' }]);
    setForm({ name: '', date: '', kind: form.kind });
  };
  const update = (id, patch) => setList(list.map(d => (d.id === id ? { ...d, ...patch } : d)));
  const sorted = [...list].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
  const upcoming = list.filter(d => d.date && parseDate(d.date) >= today);
  const soon = upcoming.filter(d => (parseDate(d.date) - today) / DAY <= 30).length;

  return (
    <>
      <StatGrid items={[{ label: 'Total', value: list.length }, { label: 'Upcoming', value: upcoming.length }, { label: 'In 30 days', value: soon, color: soon ? '#ffc27a' : undefined }]} />
      <div className="mini-head">Add a deadline</div>
      <Field label="What" id="dl-name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Cambridge PhD + Gates" />
      <div className="row">
        <Field label="Date" id="dl-date" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
        <div className="field">
          <label htmlFor="dl-kind">Type</label>
          <select id="dl-kind" className="input" value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value })}>
            {['Application', 'Scholarship', 'Test', 'Recommendation', 'Interview', 'Visa', 'Other'].map(k => <option key={k}>{k}</option>)}
          </select>
        </div>
      </div>
      <button className="btn primary block" onClick={add}><Plus size={18} />Add</button>
      <Note>Tip: add universities and scholarships straight from the PhD Hub. "Add to Calendar" puts dates in your iPhone Calendar with reminders 1 week and 1 day before.</Note>

      <div className="mini-head">Your deadlines</div>
      {upcoming.length > 0 && <button className="btn ghost block" onClick={() => openIcs(upcoming)}><CalendarPlus size={16} />Add all {upcoming.length} to Calendar</button>}
      {!sorted.length && <Empty icon={CalendarClock}>Nothing yet. Future you will be grateful.</Empty>}
      {sorted.map(d => {
        const days = d.date ? Math.round((parseDate(d.date) - today) / DAY) : null;
        const docsDone = APP_DOCS.filter(x => d.docs?.[x]).length;
        const isOpen = open === d.id;
        return (
          <div className={`hub-card${isOpen ? ' open' : ''}`} key={d.id}>
            <button className="hub-top" onClick={() => setOpen(isOpen ? null : d.id)}>
              <div className={`dl-days${days === null ? '' : days < 0 ? ' past' : days <= 14 ? ' soon' : ''}`}>
                <b>{days === null ? '?' : days < 0 ? '✓' : days}</b><small>{days === null ? 'no date' : days < 0 ? 'past' : days === 1 ? 'day' : 'days'}</small>
              </div>
              <div className="grow"><b>{d.name}</b><small>{d.kind}{d.date ? ` · ${fmtDate(parseDate(d.date))}` : ''}</small><ProgressBar value={docsDone / APP_DOCS.length} /></div>
              <ChevronDown size={18} className="chev" />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div className="hub-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                  <Field label="Date" id={`dd-${d.id}`} type="date" value={d.date} onChange={e => update(d.id, { date: e.target.value })} />
                  <h6>Documents ({docsDone}/{APP_DOCS.length})</h6>
                  {APP_DOCS.map(x => (
                    <button key={x} className={`check-row${d.docs?.[x] ? ' done' : ''}`} onClick={() => {
                      const docs = { ...d.docs, [x]: !d.docs?.[x] };
                      update(d.id, { docs });
                      if (APP_DOCS.every(k => docs[k])) burst({ particleCount: 90 });
                    }}>
                      <span className="box">{d.docs?.[x] && <Check size={13} strokeWidth={3} />}</span><span>{x}</span>
                    </button>
                  ))}
                  <textarea className="input" rows={3} value={d.notes} onChange={e => update(d.id, { notes: e.target.value })} placeholder="Portal link, login hint, fee, contact person…" />
                  <div className="row">
                    {d.date && <button className="btn ghost sm" onClick={() => openIcs([d], d.name.slice(0, 30))}><CalendarPlus size={15} />Add to Calendar</button>}
                    <button className="btn ghost sm" onClick={() => setList(list.filter(x => x.id !== d.id))}><Trash2 size={15} />Remove</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </>
  );
}

/* ---------------- Professor outreach ---------------- */
function emailTemplate(p, me) {
  return `Subject: Prospective PhD student: interest in ${p.topic || 'your research'}

Dear Prof. ${p.name ? p.name.split(' ').slice(-1)[0] : '[Surname]'},

I am ${me}, a final-year Integrated M.Sc Biotechnology student at VIT Vellore, currently doing a one-year research project at CSIR, Hyderabad, where I work on ${p.myWork || '[your project in one line]'}.

I recently read your ${p.paper ? `paper "${p.paper}"` : 'recent work'} and was especially interested in ${p.topic || '[the specific aspect]'}. It connects closely with my experience in ${p.skills || '[techniques/skills]'}.

I am planning to apply for PhD programs starting ${p.intake || '[intake]'}, and I would be grateful to know whether you expect to take new PhD students in your group${p.uni ? ` at ${p.uni}` : ''}. I have attached my CV for your reference.

Thank you for your time. I would be happy to share more details or talk at your convenience.

Kind regards,
${me}
Integrated M.Sc Biotechnology, VIT Vellore | Project trainee, CSIR Hyderabad`;
}

function Outreach() {
  const [raw, setList] = useLocalStorage('phdOutreach', []);
  const list = Array.isArray(raw) ? raw : [];
  const blank = { name: '', uni: '', email: '', topic: '', paper: '', myWork: '', skills: '', intake: '' };
  const [form, setForm] = useState(blank);
  const [open, setOpen] = useState(null);
  const [preview, setPreview] = useState(null);
  const toast = useToast();

  const add = () => {
    if (!form.name.trim()) return toast('Add the professor\'s name', UserRound);
    setList([...list, { id: uid(), ...form, status: 'todo', sentOn: '', notes: '' }]);
    setForm(blank);
  };
  const update = (id, patch) => setList(list.map(x => (x.id === id ? { ...x, ...patch } : x)));
  const copy = async text => { try { await navigator.clipboard.writeText(text); toast('Email copied', Copy); } catch { toast('Could not copy; long-press to select', Copy); } };
  const counts = OUTREACH_STATUS.map(s => ({ label: s.label, value: list.filter(x => x.status === s.id).length, color: s.color }));

  return (
    <>
      <StatGrid items={[{ label: 'Professors', value: list.length }, counts[1], counts[2]]} />
      <div className="mini-head">Add a professor</div>
      <div className="row">
        <Field label="Name" id="o-name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Prof. Jane Doe" />
        <Field label="University" id="o-uni" value={form.uni} onChange={e => setForm({ ...form, uni: e.target.value })} placeholder="ETH Zurich" />
      </div>
      <Field label="Email" id="o-email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      <Field label="Their topic that excites you" id="o-topic" value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })} placeholder="CRISPR screens in T cells" />
      <Field label="A paper of theirs you read" id="o-paper" value={form.paper} onChange={e => setForm({ ...form, paper: e.target.value })} />
      <Field label="Your work, in one line" id="o-work" value={form.myWork} onChange={e => setForm({ ...form, myWork: e.target.value })} />
      <div className="row">
        <Field label="Your relevant skills" id="o-skills" value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} placeholder="qPCR, cell culture" />
        <Field label="Intake" id="o-intake" value={form.intake} onChange={e => setForm({ ...form, intake: e.target.value })} placeholder="Fall 2028" />
      </div>
      <button className="btn primary block" onClick={add}><Plus size={18} />Save & make email</button>

      <div className="mini-head">Your list</div>
      {!list.length && <Empty icon={Mail}>Add a professor to get a ready-to-edit email.</Empty>}
      {list.map(x => {
        const st = OUTREACH_STATUS.find(s => s.id === x.status) || OUTREACH_STATUS[0];
        const isOpen = open === x.id;
        const text = emailTemplate(x, PERSON.fullName);
        return (
          <div className={`hub-card${isOpen ? ' open' : ''}`} key={x.id}>
            <button className="hub-top" onClick={() => setOpen(isOpen ? null : x.id)}>
              <UserRound size={18} className="hub-ico" />
              <div className="grow"><b>{x.name}</b><small>{x.uni || 'University'}{x.sentOn ? ` · sent ${x.sentOn}` : ''}</small></div>
              <span className="badge" style={{ background: st.color + '26', color: st.color }}>{st.label}</span>
            </button>
            {isOpen && (
              <div className="hub-body">
                <div className="chips">
                  {OUTREACH_STATUS.map(s => (
                    <button key={s.id} className={`chip${x.status === s.id ? ' on' : ''}`} style={x.status === s.id ? { background: s.color, color: '#2a0914' } : undefined}
                      onClick={() => update(x.id, { status: s.id, sentOn: s.id === 'sent' && !x.sentOn ? new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : x.sentOn })}>{s.label}</button>
                  ))}
                </div>
                <div className="row">
                  <button className="btn ghost sm" onClick={() => setPreview(preview === x.id ? null : x.id)}><Mail size={15} />{preview === x.id ? 'Hide email' : 'Show email'}</button>
                  <button className="btn ghost sm" onClick={() => copy(text)}><Copy size={15} />Copy</button>
                </div>
                {preview === x.id && <pre className="email-pre">{text}</pre>}
                {x.email && (
                  <a className="btn primary sm" href={`mailto:${x.email}?subject=${encodeURIComponent(text.split('\n')[0].replace('Subject: ', ''))}&body=${encodeURIComponent(text.split('\n').slice(2).join('\n'))}`}>
                    <Send size={15} />Open in mail app
                  </a>
                )}
                <textarea className="input" rows={2} value={x.notes} onChange={e => update(x.id, { notes: e.target.value })} placeholder="Reply notes, follow-up date…" />
                <button className="btn ghost sm" onClick={() => setList(list.filter(y => y.id !== x.id))}><Trash2 size={15} />Remove</button>
              </div>
            )}
          </div>
        );
      })}
      <Note>Keep it short and specific, attach your CV, and follow up once after 10–14 days if there is no reply.</Note>
    </>
  );
}

const TABS = [
  { id: 'dl', label: 'Deadlines', icon: CalendarClock },
  { id: 'prof', label: 'Professors', icon: Mail }
];

export default function Apply() {
  const [tab, setTab] = useState('dl');
  return (
    <>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'dl' && <Deadlines />}
      {tab === 'prof' && <Outreach />}
    </>
  );
}
