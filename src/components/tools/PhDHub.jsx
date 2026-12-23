import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, BookOpen, CalendarPlus, Check, ChevronDown, ExternalLink, Globe2, MapPin, Plus, Search, ShieldCheck, University } from 'lucide-react';
import { AREAS, COUNTRIES, COUNTRY_GUIDES, SCHOLARSHIPS, UNIVERSITIES, findLink } from '../../data/phd';
import { PERSON } from '../../data/content';
import { useLocalStorage } from '../../hooks';
import { diffYMD, uid } from '../../lib/utils';
import { useToast } from '../Toast';
import { Field, Note, Tabs } from './shared';

const flag = id => COUNTRIES.find(c => c.id === id)?.flag || 'INT';

/** Adds an item to the deadlines tool (shared storage). */
export function useAddDeadline() {
  const [list, setList] = useLocalStorage('phdDeadlines', []);
  const toast = useToast();
  return (name, kind = 'Application') => {
    const arr = Array.isArray(list) ? list : [];
    if (arr.some(d => d.name === name)) return toast('Already in your deadlines', CalendarPlus);
    setList([...arr, { id: uid(), name, kind, date: '', docs: {}, notes: '' }]);
    toast('Added to Deadlines. Set the date there', CalendarPlus);
  };
}

function Ext({ href, children }) {
  return <a className="ext-link" href={href} target="_blank" rel="noreferrer">{children}<ExternalLink size={12} /></a>;
}

function Universities() {
  const [country, setCountry] = useState('all');
  const [area, setArea] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [tracker, setTracker] = useLocalStorage('universities', []);
  const addDeadline = useAddDeadline();
  const toast = useToast();

  const list = useMemo(() => UNIVERSITIES.filter(x =>
    (country === 'all' || x.country === country) &&
    (area === 'all' || x.areas.includes(area)) &&
    (!q || `${x.name} ${x.city} ${x.program}`.toLowerCase().includes(q.toLowerCase()))
  ), [country, area, q]);

  const track = x => {
    const arr = Array.isArray(tracker) ? tracker : [];
    if (arr.some(t => t.name === x.name)) return toast('Already in your tracker', University);
    setTracker([...arr, { id: uid(), name: x.name, program: x.program, deadline: '', fee: '', status: 'research', notes: `${x.city}. ${x.note || ''}`.trim() }]);
    toast('Added to PhD planner → Universities', Check);
  };

  return (
    <>
      <div className="search-box"><Search size={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search university, city or program" /></div>
      <div className="chips scroll-x">
        <button className={`chip${country === 'all' ? ' on' : ''}`} onClick={() => setCountry('all')}>All countries</button>
        {COUNTRIES.map(c => <button key={c.id} className={`chip${country === c.id ? ' on' : ''}`} onClick={() => setCountry(c.id)}>{c.label}</button>)}
      </div>
      <div className="chips scroll-x mt-sm">
        <button className={`chip${area === 'all' ? ' on' : ''}`} onClick={() => setArea('all')}>All areas</button>
        {AREAS.map(a => <button key={a.id} className={`chip${area === a.id ? ' on' : ''}`} onClick={() => setArea(a.id)}>{a.label}</button>)}
      </div>
      <p className="hub-count">{list.length} programs</p>
      {list.map(x => {
        const isOpen = open === x.name;
        const g = COUNTRY_GUIDES[x.country];
        return (
          <div className={`hub-card${isOpen ? ' open' : ''}`} key={x.name}>
            <button className="hub-top" onClick={() => setOpen(isOpen ? null : x.name)}>
              <span className="hub-flag">{flag(x.country)}</span>
              <div className="grow"><b>{x.name}</b><small><MapPin size={11} />{x.city}</small></div>
              <ChevronDown size={18} className="chev" />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div className="hub-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                  <p className="hub-prog"><BookOpen size={14} />{x.program}</p>
                  <div className="chips">{x.areas.map(a => <span key={a} className="chip">{AREAS.find(z => z.id === a)?.label}</span>)}</div>
                  {x.note && <p className="hub-note">{x.note}</p>}
                  <dl className="hub-dl">
                    <dt>Funding</dt><dd>{g.funding}</dd>
                    <dt>Tests</dt><dd>{g.tests}</dd>
                    <dt>When</dt><dd>{g.timeline.map(t => t[0] + ': ' + t[1]).slice(0, 3).join(' · ')}</dd>
                  </dl>
                  <div className="hub-actions">
                    <Ext href={`https://www.${x.site}`}>Official site</Ext>
                    <Ext href={findLink(x)}>Find program page</Ext>
                  </div>
                  <div className="row">
                    <button className="btn ghost sm" onClick={() => track(x)}><Plus size={15} />Track</button>
                    <button className="btn ghost sm" onClick={() => addDeadline(`${x.name}: ${x.program}`)}><CalendarPlus size={15} />Deadline</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
      <Note>A starting list of strong places for biology and biotech, not a ranking. Confirm program details, deadlines and requirements on each official site.</Note>
    </>
  );
}

function HowToApply() {
  const [c, setC] = useState('us');
  const g = COUNTRY_GUIDES[c];
  return (
    <>
      <div className="chips scroll-x">
        {COUNTRIES.map(x => <button key={x.id} className={`chip${c === x.id ? ' on' : ''}`} onClick={() => setC(x.id)}>{x.label}</button>)}
      </div>
      <motion.div key={c} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="guide-block"><h5><Globe2 size={15} />How it works</h5><p>{g.model}</p></div>
        <div className="guide-block"><h5><Award size={15} />Funding</h5><p>{g.funding}</p></div>
        <div className="guide-block">
          <h5><CalendarPlus size={15} />Timeline</h5>
          <ol className="timeline-mini">{g.timeline.map(([w, t]) => <li key={w + t}><b>{w}</b><span>{t}</span></li>)}</ol>
        </div>
        <div className="guide-block"><h5><BookOpen size={15} />Tests</h5><p>{g.tests}</p></div>
        <div className="guide-block"><h5><ShieldCheck size={15} />Tips for you</h5><ul className="tick-list">{g.tips.map(t => <li key={t}>{t}</li>)}</ul></div>
      </motion.div>
      <Note>General guidance. Each university sets its own rules; always confirm on the official site.</Note>
    </>
  );
}

function ScholarshipCard({ s, status }) {
  const [open, setOpen] = useState(false);
  const addDeadline = useAddDeadline();
  return (
    <div className={`hub-card${open ? ' open' : ''}`}>
      <button className="hub-top" onClick={() => setOpen(!open)}>
        <span className="hub-flag">{s.country === 'in' ? 'IN' : flag(s.country)}</span>
        <div className="grow"><b>{s.name}</b><small>{s.where}</small></div>
        {status && <span className={`elig-dot ${status[0]}`} title={status[1]} />}
        <ChevronDown size={18} className="chev" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="hub-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <dl className="hub-dl">
              <dt>Covers</dt><dd>{s.amount}</dd>
              <dt>Deadline</dt><dd>{s.deadline}{s.verified && <span className="verified"> · checked Dec 2026</span>}</dd>
            </dl>
            <h6>Eligibility</h6>
            <ul className="tick-list">{s.eligibility.map(e => <li key={e}>{e}</li>)}</ul>
            <h6>How to apply</h6>
            <ol className="step-list">{s.how.map(e => <li key={e}>{e}</li>)}</ol>
            {status && <p className={`elig-line ${status[0]}`}>{status[1]}</p>}
            <div className="hub-actions">
              <Ext href={s.link}>Official page</Ext>
              <button className="btn ghost sm" onClick={() => addDeadline(s.name, 'Scholarship')}><CalendarPlus size={15} />Add deadline</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Scholarships({ profile }) {
  const [c, setC] = useState('all');
  const list = SCHOLARSHIPS.filter(s => c === 'all' || s.country === c);
  return (
    <>
      <div className="chips scroll-x">
        <button className={`chip${c === 'all' ? ' on' : ''}`} onClick={() => setC('all')}>All</button>
        {[...COUNTRIES, { id: 'in', label: 'From India', flag: 'IN' }].filter(x => SCHOLARSHIPS.some(s => s.country === x.id)).map(x => (
          <button key={x.id} className={`chip${c === x.id ? ' on' : ''}`} onClick={() => setC(x.id)}>{x.label}</button>
        ))}
      </div>
      <p className="hub-count">{list.length} funding options · dots show your fit from the "Am I eligible?" tab</p>
      {list.map(s => <ScholarshipCard key={s.id} s={s} status={profile ? s.check(profile) : null} />)}
      <Note>Amounts and deadlines change every year. Items marked "checked Dec 2026" were confirmed for the 2027–28 cycle; for others, the usual month is shown. Always confirm on the official page.</Note>
    </>
  );
}

function Eligibility({ profile, setProfile }) {
  const p = profile;
  const set = patch => setProfile({ ...p, ...patch });
  const results = SCHOLARSHIPS.map(s => [s, s.check(p)]);
  const count = k => results.filter(r => r[1][0] === k).length;
  const toggle = (key, label) => (
    <button className={`check-row${p[key] ? ' done' : ''}`} onClick={() => set({ [key]: !p[key] })}>
      <span className="box">{p[key] && <Check size={13} strokeWidth={3} />}</span><span>{label}</span>
    </button>
  );
  return (
    <>
      <p className="tool-intro">Fill this once. It is saved on your phone and colours the scholarship list.</p>
      <div className="row">
        <Field label="Age" id="el-age" type="number" value={p.age} onChange={e => set({ age: parseFloat(e.target.value) || '' })} />
        <Field label="CGPA (out of 10)" id="el-cgpa" type="number" inputMode="decimal" value={p.cgpa} onChange={e => set({ cgpa: parseFloat(e.target.value) || '' })} placeholder="e.g. 8.9" />
      </div>
      <Field label="English test (e.g. IELTS 7.5)" id="el-eng" value={p.english} onChange={e => set({ english: e.target.value })} placeholder="Not taken yet" />
      {toggle('india', 'Indian citizen living in India')}
      {toggle('masters', 'Master\'s completed (Integrated M.Sc done)')}
      {toggle('supervisor', 'A professor abroad has agreed to host me')}
      {toggle('admission', 'I have a PhD admission offer')}

      <div className="elig-sum">
        <span className="ok"><b>{count('ok')}</b>looks good</span>
        <span className="maybe"><b>{count('maybe')}</b>next step needed</span>
        <span className="no"><b>{count('no')}</b>not eligible</span>
      </div>
      {results.map(([s, [st, msg]]) => (
        <div key={s.id} className={`elig-row ${st}`}>
          <span className={`elig-dot ${st}`} />
          <div className="grow"><b>{s.name}</b><small>{msg}</small></div>
        </div>
      ))}
      <Note>A quick self-check against the main published criteria, not an official decision.</Note>
    </>
  );
}

const TABS = [
  { id: 'uni', label: 'Universities', icon: University },
  { id: 'how', label: 'How to apply', icon: Globe2 },
  { id: 'sch', label: 'Scholarships', icon: Award },
  { id: 'elig', label: 'Am I eligible?', icon: ShieldCheck }
];

export default function PhDHub() {
  const [tab, setTab] = useState('uni');
  const age = diffYMD(PERSON.birthDate, new Date()).y;
  const [profile, setProfile] = useLocalStorage('phdProfile', { age, cgpa: '', english: '', india: true, masters: false, supervisor: false, admission: false });
  return (
    <>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'uni' && <Universities />}
      {tab === 'how' && <HowToApply />}
      {tab === 'sch' && <Scholarships profile={profile} />}
      {tab === 'elig' && <Eligibility profile={profile} setProfile={setProfile} />}
    </>
  );
}

