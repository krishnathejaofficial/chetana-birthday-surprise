import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, GraduationCap, ListChecks, Plane, Plus, Sparkles, Target, Trash2, University } from 'lucide-react';
import { UNI_IDEAS, UNI_STATUSES, US_ROADMAP } from '../../data/corner';
import { useLocalStorage } from '../../hooks';
import { DAY, burst, fmtDate, parseDate, startOfDay, uid } from '../../lib/utils';
import { useToast } from '../Toast';
import { Empty, Field, Note, ProgressBar, Ring, StatGrid, Tabs } from './shared';

const ALL_ITEMS = US_ROADMAP.flatMap(p => p.items);

export function roadmapProgress() {
  try {
    const done = JSON.parse(localStorage.getItem('roadmapDone')) || {};
    return ALL_ITEMS.filter(i => done[i.id]).length / ALL_ITEMS.length;
  } catch { return 0; }
}

function Roadmap() {
  const [done, setDone] = useLocalStorage('roadmapDone', {});
  const [intake, setIntake] = useLocalStorage('usIntake', `Fall ${new Date().getFullYear() + 2}`);
  const [openPhase, setOpenPhase] = useState(() => {
    const i = US_ROADMAP.findIndex(p => p.items.some(it => !done[it.id]));
    return i === -1 ? 0 : i;
  });
  const total = ALL_ITEMS.length, count = ALL_ITEMS.filter(i => done[i.id]).length;
  const yr = parseInt((intake.match(/\d{4}/) || [])[0]) || new Date().getFullYear() + 2;
  const season = /spring/i.test(intake) ? 0 : 7; // Jan or Aug
  const target = new Date(yr, season, 15);
  const daysLeft = Math.round((target - startOfDay(new Date())) / DAY);

  const toggle = id => {
    const next = { ...done, [id]: !done[id] };
    setDone(next);
    if (!done[id] && ALL_ITEMS.every(i => next[i.id])) burst({ particleCount: 160 });
  };

  return (
    <>
      <div className="dream-hero">
        <Ring value={count / total} size={118} stroke={10}>
          <b className="ring-big">{Math.round((count / total) * 100)}%</b>
          <small>{count}/{total} steps</small>
        </Ring>
        <div className="grow">
          <small className="kicker">Target intake</small>
          <select className="input inline-select" value={intake} onChange={e => setIntake(e.target.value)}>
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() + i).flatMap(y => [`Spring ${y}`, `Fall ${y}`]).map(o => <option key={o}>{o}</option>)}
          </select>
          <p className="dream-count"><Plane size={14} />{daysLeft > 0 ? `${daysLeft} days to go` : 'It’s time to fly!'}</p>
        </div>
      </div>

      {US_ROADMAP.map((p, pi) => {
        const pc = p.items.filter(i => done[i.id]).length;
        const isOpen = openPhase === pi;
        return (
          <div className={`phase${pc === p.items.length ? ' complete' : ''}`} key={p.phase}>
            <button className="phase-head" onClick={() => setOpenPhase(isOpen ? -1 : pi)}>
              <span className="phase-num">{pc === p.items.length ? <Check size={14} /> : pi + 1}</span>
              <div className="grow"><b>{p.phase}</b><small>{p.when}</small></div>
              <span className="phase-count">{pc}/{p.items.length}</span>
              <ChevronDown size={18} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: '.3s' }} />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div className="phase-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                  {p.items.map(it => (
                    <button key={it.id} className={`check-row${done[it.id] ? ' done' : ''}`} onClick={() => toggle(it.id)}>
                      <span className="box">{done[it.id] && <Check size={13} strokeWidth={3} />}</span>
                      <span>{it.text}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
      <Note>General guidance. Always confirm requirements on each university’s official website.</Note>
    </>
  );
}

function Universities() {
  const [unis, setUnis] = useLocalStorage('universities', []);
  const [form, setForm] = useState({ name: '', program: '', deadline: '', fee: '' });
  const [openId, setOpenId] = useState(null);
  const toast = useToast();
  const list = Array.isArray(unis) ? unis : [];
  const today = startOfDay(new Date());

  const add = (u = form) => {
    if (!u.name.trim()) return toast('Add the university name', University);
    if (list.some(x => x.name === u.name && x.program === u.program)) return toast('Already in your list', University);
    setUnis([...list, { id: uid(), name: u.name.trim(), program: u.program.trim(), deadline: u.deadline || '', fee: u.fee || '', status: 'research', notes: '' }]);
    setForm({ name: '', program: '', deadline: '', fee: '' });
    toast('University added', Check);
  };
  const update = (id, patch) => setUnis(list.map(u => (u.id === id ? { ...u, ...patch } : u)));
  const sorted = [...list].sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));
  const counts = UNI_STATUSES.map(s => ({ label: s.label, value: list.filter(u => u.status === s.id).length, color: s.color }));

  return (
    <>
      <StatGrid items={[{ label: 'Total', value: list.length }, ...counts.slice(1, 4)]} />
      <div className="mini-head">Add a university</div>
      <Field label="University" id="u-name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Boston University" />
      <Field label="Program" id="u-prog" value={form.program} onChange={e => setForm({ ...form, program: e.target.value })} placeholder="PhD, Biological Sciences" />
      <div className="row">
        <Field label="Deadline" id="u-dl" type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
        <Field label="App fee (USD)" id="u-fee" type="number" inputMode="decimal" value={form.fee} onChange={e => setForm({ ...form, fee: e.target.value })} placeholder="90" />
      </div>
      <button className="btn primary block" onClick={() => add()}><Plus size={18} />Add to my list</button>

      <div className="mini-head">Ideas to explore</div>
      <div className="chips">
        {UNI_IDEAS.map(u => (
          <button key={u.name} className="chip" onClick={() => add({ ...u, deadline: '', fee: '' })}><Plus size={12} />{u.name}</button>
        ))}
      </div>
      <Note>Suggestions only. Check each program’s current details on its official site.</Note>

      <div className="mini-head">My universities</div>
      {!sorted.length && <Empty icon={GraduationCap}>Your dream list starts here.</Empty>}
      <AnimatePresence initial={false}>
        {sorted.map(u => {
          const st = UNI_STATUSES.find(s => s.id === u.status) || UNI_STATUSES[0];
          const dl = u.deadline ? Math.round((parseDate(u.deadline) - today) / DAY) : null;
          return (
            <motion.div key={u.id} layout className="uni" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -60 }}>
              <button className="uni-top" onClick={() => setOpenId(openId === u.id ? null : u.id)}>
                <div className="uni-logo">{u.name.split(' ').filter(w => /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join('') || 'U'}</div>
                <div className="grow">
                  <b>{u.name}</b>
                  <small>{u.program || 'Program'}{u.fee ? ` · $${u.fee}` : ''}</small>
                </div>
                <div className="uni-right">
                  <span className="badge" style={{ background: st.color + '26', color: st.color }}>{st.label}</span>
                  {dl !== null && <small className={dl < 0 ? 'past' : dl <= 14 ? 'soon' : ''}>{dl < 0 ? 'Deadline passed' : dl === 0 ? 'Due today' : `${dl} days left`}</small>}
                </div>
              </button>
              {openId === u.id && (
                <div className="paper-more">
                  <div className="chips">
                    {UNI_STATUSES.map(s => (
                      <button key={s.id} className={`chip${u.status === s.id ? ' on' : ''}`} style={u.status === s.id ? { background: s.color, color: '#2a0914' } : undefined}
                        onClick={() => { update(u.id, { status: s.id }); if (s.id === 'admit') burst({ particleCount: 150 }); }}>{s.label}</button>
                    ))}
                  </div>
                  <div className="row">
                    <Field label="Deadline" id={`dl-${u.id}`} type="date" value={u.deadline} onChange={e => update(u.id, { deadline: e.target.value })} />
                    <Field label="Fee (USD)" id={`fee-${u.id}`} type="number" value={u.fee} onChange={e => update(u.id, { fee: e.target.value })} />
                  </div>
                  {u.deadline && <small className="field-hint">{fmtDate(parseDate(u.deadline))}</small>}
                  <textarea className="input" rows={3} value={u.notes} onChange={e => update(u.id, { notes: e.target.value })} placeholder="Requirements, professors, portal login hints…" />
                  <button className="btn ghost sm" onClick={() => setUnis(list.filter(x => x.id !== u.id))}><Trash2 size={15} />Remove</button>
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </>
  );
}

const TESTS = {
  toefl: { label: 'TOEFL iBT', parts: [['Reading', 30], ['Listening', 30], ['Speaking', 30], ['Writing', 30]], total: 120, target: 100 },
  ielts: { label: 'IELTS', parts: [['Listening', 9], ['Reading', 9], ['Writing', 9], ['Speaking', 9]], total: 9, target: 7, avg: true },
  gre: { label: 'GRE', parts: [['Verbal', 170], ['Quant', 170], ['Writing', 6]], total: 340, target: 315, sumFirst: 2 }
};

function Scores() {
  const [test, setTest] = useState('toefl');
  const [scores, setScores] = useLocalStorage('testScores', {});
  const [targets, setTargets] = useLocalStorage('testTargets', {});
  const T = TESTS[test];
  const s = scores[test] || {};
  const target = targets[test] ?? T.target;
  const vals = T.parts.map(([n]) => parseFloat(s[n]) || 0);
  const sum = T.avg ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 2) / 2 : vals.slice(0, T.sumFirst || vals.length).reduce((a, b) => a + b, 0);
  const anyEntered = vals.some(Boolean);
  const set = (n, v) => setScores({ ...scores, [test]: { ...s, [n]: v } });

  return (
    <>
      <div className="seg three">{Object.entries(TESTS).map(([k, t]) => <button key={k} className={test === k ? 'on' : ''} onClick={() => setTest(k)}>{t.label}</button>)}</div>
      <div className="score-hero">
        <Ring value={anyEntered ? (T.sumFirst ? (sum - 260) / 80 : sum / T.total) : 0} size={120}>
          <b className="ring-big">{anyEntered ? sum : '–'}</b>
          <small>{T.avg ? 'Overall band' : T.sumFirst ? 'V + Q' : `of ${T.total}`}</small>
        </Ring>
        <div className="grow">
          <div className="field">
            <label htmlFor="target">My target</label>
            <input id="target" className="input" type="number" inputMode="decimal" value={target} onChange={e => setTargets({ ...targets, [test]: e.target.value })} />
          </div>
          {anyEntered && (sum >= parseFloat(target)
            ? <p className="good-line"><Sparkles size={14} />Target reached!</p>
            : <p className="muted-line"><Target size={14} />{Math.round((parseFloat(target) - sum) * 10) / 10} to go</p>)}
        </div>
      </div>
      {T.parts.map(([n, max]) => (
        <div className="score-row" key={n}>
          <label htmlFor={`sc-${n}`}>{n}</label>
          <ProgressBar value={(parseFloat(s[n]) || 0) / max} />
          <input id={`sc-${n}`} className="input score-input" type="number" inputMode="decimal" placeholder={`/${max}`} value={s[n] || ''} onChange={e => set(n, e.target.value)} />
        </div>
      ))}
      <Note>Typical targets vary by program. Check each university’s minimum scores.</Note>
    </>
  );
}

function Gpa() {
  const [cgpa, setCgpa] = useState('');
  const [scale, setScale] = useState('10');
  const [pct, setPct] = useState('');
  const [minPass, setMinPass] = useState('5');
  const c = parseFloat(cgpa), sc = parseFloat(scale) || 10;
  const nmin = parseFloat(minPass) || 0;
  const german = Number.isFinite(c) && sc > nmin ? Math.min(4, Math.max(1, 1 + (3 * (sc - c)) / (sc - nmin))) : null;
  const ten = Number.isFinite(c) ? (c / sc) * 10 : null;
  const uk = ten === null ? null : ten >= 8.5 ? 'Likely First-class equivalent at most UK universities' : ten >= 7 ? 'Usually accepted as an upper second (2:1) or better' : ten >= 6 ? '2:1 at some universities, 2:2 at others' : 'Likely 2:2 equivalent';
  const simple = Number.isFinite(c) ? Math.min(4, (c / sc) * 4) : null;
  const asPct = Number.isFinite(c) && sc === 10 ? c * 9.5 : null;
  const p = parseFloat(pct);
  const fromPct = Number.isFinite(p) ? (p >= 85 ? 4.0 : p >= 75 ? 3.7 : p >= 70 ? 3.3 : p >= 65 ? 3.0 : p >= 60 ? 2.7 : p >= 55 ? 2.3 : p >= 50 ? 2.0 : 1.7) : null;
  return (
    <>
      <p className="tool-intro">How your Indian grades look on the US 4.0 scale, the German scale and UK classes.</p>
      <div className="row">
        <Field label="Your CGPA" id="cgpa" type="number" inputMode="decimal" value={cgpa} onChange={e => setCgpa(e.target.value)} placeholder="8.6" />
        <div className="field">
          <label htmlFor="scale">Out of</label>
          <select id="scale" className="input" value={scale} onChange={e => setScale(e.target.value)}><option>10</option><option>4</option><option>5</option></select>
        </div>
      </div>
      {simple !== null && (
        <div className="answer">
          <small>Approximate US GPA</small>
          <b>{simple.toFixed(2)} / 4.0</b>
          {asPct !== null && <span>About {asPct.toFixed(1)}% (CGPA × 9.5)</span>}
        </div>
      )}
      {german !== null && (
        <>
          <div className="mini-head">Germany (modified Bavarian formula)</div>
          <Field label="Minimum passing CGPA" id="minpass" type="number" inputMode="decimal" value={minPass} onChange={e => setMinPass(e.target.value)} hint="Check your transcript; often 4 or 5 on a 10-point scale" />
          <div className="answer"><small>German grade (1.0 is best)</small><b>{german.toFixed(1)}</b><span>{german <= 1.5 ? 'Sehr gut (very good)' : german <= 2.5 ? 'Gut (good)' : 'Befriedigend (satisfactory)'}</span></div>
        </>
      )}
      {uk && <div className="answer"><small>UK classification (rough guide)</small><b className="small-b">{uk}</b><span>UK universities publish country-specific equivalency tables</span></div>}
      <div className="mini-head">Or from percentage</div>
      <Field label="Percentage" id="pct" type="number" inputMode="decimal" value={pct} onChange={e => setPct(e.target.value)} placeholder="78" />
      {fromPct !== null && <div className="answer"><small>Approximate US GPA</small><b>{fromPct.toFixed(1)} / 4.0</b></div>}
      <Note>Estimates only. Official evaluators (like WES) and universities use their own methods.</Note>
    </>
  );
}

const TABS = [
  { id: 'road', label: 'Roadmap', icon: ListChecks },
  { id: 'uni', label: 'Universities', icon: University },
  { id: 'scores', label: 'Test scores', icon: Target },
  { id: 'gpa', label: 'GPA', icon: GraduationCap }
];

export default function USDream() {
  const [tab, setTab] = useState('road');
  return (
    <>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'road' && <Roadmap />}
      {tab === 'uni' && <Universities />}
      {tab === 'scores' && <Scores />}
      {tab === 'gpa' && <Gpa />}
    </>
  );
}
