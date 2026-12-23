import { useState } from 'react';
import { Eye, PenLine, Plus, Printer, Trash2 } from 'lucide-react';
import { PERSON } from '../../data/content';
import { useLocalStorage } from '../../hooks';
import { uid } from '../../lib/utils';
import { Field, Note } from './shared';
import { printNode } from '../../lib/print';

const SECTIONS = [
  { id: 'edu', label: 'Education', fields: ['Degree', 'Institution', 'Years', 'Grade / details'] },
  { id: 'research', label: 'Research experience', fields: ['Project title', 'Lab / institute', 'Dates', 'What you did and found'] },
  { id: 'pubs', label: 'Publications & presentations', fields: ['Title', 'Venue / journal', 'Year', 'Authors / type'] },
  { id: 'awards', label: 'Awards & scholarships', fields: ['Award', 'From', 'Year', 'Details'] },
  { id: 'lead', label: 'Leadership & activities', fields: ['Role', 'Organisation', 'Dates', 'Details'] }
];

const DEFAULT = {
  name: PERSON.fullName, email: '', phone: '', location: 'Hyderabad, India', links: '',
  summary: 'Integrated M.Sc Biotechnology student passionate about research, with hands-on lab experience and strong communication skills.',
  skills: 'Wet lab: \nAnalysis & software: \nLanguages: English',
  edu: [{ id: 'e1', v: ['Integrated M.Sc Biotechnology', 'VIT Vellore', '2022 – 2027', 'CGPA: '] }],
  research: [{ id: 'r1', v: ['Research project', 'CSIR, Hyderabad', '2026 – 2027', ''] }],
  pubs: [], awards: [], lead: []
};

function Preview({ cv }) {
  return (
    <div className="cv-paper" id="cv-print">
      <h2>{cv.name}</h2>
      <p className="cv-contact">{[cv.email, cv.phone, cv.location, cv.links].filter(Boolean).join('  ·  ')}</p>
      {cv.summary && <p className="cv-summary">{cv.summary}</p>}
      {SECTIONS.map(s => cv[s.id]?.length ? (
        <section key={s.id}>
          <h3>{s.label}</h3>
          {cv[s.id].map(e => (
            <div className="cv-entry" key={e.id}>
              <div className="cv-line"><b>{e.v[0]}</b><span>{e.v[2]}</span></div>
              {e.v[1] && <i>{e.v[1]}</i>}
              {e.v[3] && <p>{e.v[3]}</p>}
            </div>
          ))}
        </section>
      ) : null)}
      {cv.skills && <section><h3>Skills</h3>{cv.skills.split('\n').filter(l => l.replace(/^[^:]*:\s*/, '').trim()).map(l => <p key={l}>{l}</p>)}</section>}
    </div>
  );
}

export default function CV() {
  const [cv, setCv] = useLocalStorage('academicCV', DEFAULT);
  const [view, setView] = useState('edit');
  const set = patch => setCv({ ...cv, ...patch });
  const setEntry = (sec, id, i, val) => set({ [sec]: cv[sec].map(e => (e.id === id ? { ...e, v: e.v.map((x, k) => (k === i ? val : x)) } : e)) });

  const print = () => printNode(document.getElementById('cv-print'), {
    css: `#print-root .cv-paper{box-shadow:none;border-radius:0;padding:0;margin:0;font-size:11pt;color:#111;background:#fff}
      #print-root h2{font-size:22pt}#print-root h3{font-size:9.5pt}`
  });

  if (view === 'preview') return (
    <>
      <div className="row">
        <button className="btn ghost sm" onClick={() => setView('edit')}><PenLine size={15} />Edit</button>
        <button className="btn primary sm" onClick={print}><Printer size={15} />Print / Save PDF</button>
      </div>
      <Preview cv={cv} />
      <Note>On iPhone: tap Print, then Share (top right) to save as PDF to Files. Keep a PhD CV to 2 pages.</Note>
    </>
  );

  return (
    <>
      <button className="btn primary block" onClick={() => setView('preview')}><Eye size={16} />Preview & export</button>
      <div className="mini-head">Basics</div>
      <Field label="Full name" id="cv-n" value={cv.name} onChange={e => set({ name: e.target.value })} />
      <div className="row">
        <Field label="Email" id="cv-e" value={cv.email} onChange={e => set({ email: e.target.value })} />
        <Field label="Phone" id="cv-p" value={cv.phone} onChange={e => set({ phone: e.target.value })} />
      </div>
      <div className="row">
        <Field label="Location" id="cv-l" value={cv.location} onChange={e => set({ location: e.target.value })} />
        <Field label="LinkedIn / ORCID" id="cv-li" value={cv.links} onChange={e => set({ links: e.target.value })} />
      </div>
      <div className="field"><label htmlFor="cv-s">Summary</label><textarea id="cv-s" className="input" rows={3} value={cv.summary} onChange={e => set({ summary: e.target.value })} /></div>
      {SECTIONS.map(s => (
        <div key={s.id}>
          <div className="mini-head">{s.label}</div>
          {(cv[s.id] || []).map(e => (
            <div className="cv-edit" key={e.id}>
              {s.fields.map((f, i) => i === 3
                ? <textarea key={f} className="input" rows={2} placeholder={f} value={e.v[i]} onChange={ev => setEntry(s.id, e.id, i, ev.target.value)} />
                : <input key={f} className="input" placeholder={f} value={e.v[i]} onChange={ev => setEntry(s.id, e.id, i, ev.target.value)} />)}
              <button className="icon-btn del" onClick={() => set({ [s.id]: cv[s.id].filter(x => x.id !== e.id) })} aria-label="Remove"><Trash2 size={15} /></button>
            </div>
          ))}
          <button className="btn ghost sm" onClick={() => set({ [s.id]: [...(cv[s.id] || []), { id: uid(), v: ['', '', '', ''] }] })}><Plus size={15} />Add</button>
        </div>
      ))}
      <div className="mini-head">Skills</div>
      <textarea className="input" rows={4} value={cv.skills} onChange={e => set({ skills: e.target.value })} />
      <Note>Saved only on this phone.</Note>
    </>
  );
}
