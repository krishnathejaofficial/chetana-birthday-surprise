import { useEffect, useState } from 'react';
import { Check, Mic, Pause, Play, RotateCcw, Shuffle, Star } from 'lucide-react';
import { INTERVIEW_QUESTIONS } from '../../data/phd';
import { useLocalStorage } from '../../hooks';
import { pad, pick, vibrate } from '../../lib/utils';
import { Note, ProgressBar } from './shared';

const CATS = ['All', ...new Set(INTERVIEW_QUESTIONS.map(q => q.cat))];

export default function Interview() {
  const [cat, setCat] = useState('All');
  const [notes, setNotes] = useLocalStorage('interviewNotes', {});
  const [ready, setReady] = useLocalStorage('interviewReady', {});
  const [practice, setPractice] = useState(null);
  const [secs, setSecs] = useState(120);
  const [running, setRunning] = useState(false);
  const list = INTERVIEW_QUESTIONS.map((q, i) => ({ ...q, i })).filter(q => cat === 'All' || q.cat === cat);
  const readyCount = INTERVIEW_QUESTIONS.filter((_, i) => ready[i]).length;

  useEffect(() => {
    if (!running) return;
    if (secs <= 0) { setRunning(false); vibrate([40, 60, 40]); return; }
    const id = setTimeout(() => setSecs(s => s - 1), 1000);
    return () => clearTimeout(id);
  }, [running, secs]);

  const start = () => { const i = pick(INTERVIEW_QUESTIONS, practice); setPractice(i); setSecs(120); setRunning(true); };

  return (
    <>
      <div className="practice card glow">
        <small className="kicker"><Mic size={13} /> Practice mode · 2 minutes per answer</small>
        {practice === null
          ? <p className="practice-q">Get a random question and answer out loud before the timer ends.</p>
          : <p className="practice-q">{INTERVIEW_QUESTIONS[practice].q}</p>}
        {practice !== null && <b className={`practice-t${secs <= 15 ? ' low' : ''}`}>{Math.floor(secs / 60)}:{pad(secs % 60)}</b>}
        <div className="row">
          <button className="btn primary sm" onClick={start}><Shuffle size={15} />{practice === null ? 'Start' : 'Next question'}</button>
          {practice !== null && <button className="btn ghost sm" onClick={() => setRunning(r => !r)}>{running ? <Pause size={15} /> : <Play size={15} />}</button>}
          {practice !== null && <button className="btn ghost sm" onClick={() => { setSecs(120); setRunning(false); }}><RotateCcw size={15} /></button>}
        </div>
      </div>

      <div className="mini-head">Question bank · {readyCount}/{INTERVIEW_QUESTIONS.length} ready</div>
      <ProgressBar value={readyCount / INTERVIEW_QUESTIONS.length} />
      <div className="chips scroll-x mt-sm">{CATS.map(c => <button key={c} className={`chip${cat === c ? ' on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}</div>
      {list.map(q => (
        <div className={`iq${ready[q.i] ? ' ready' : ''}`} key={q.i}>
          <div className="iq-top">
            <span className="badge">{q.cat}</span>
            <button className={`iq-ready${ready[q.i] ? ' on' : ''}`} onClick={() => setReady({ ...ready, [q.i]: !ready[q.i] })} aria-label="Mark ready">
              {ready[q.i] ? <Check size={14} /> : <Star size={14} />}{ready[q.i] ? 'Ready' : 'Mark ready'}
            </button>
          </div>
          <p>{q.q}</p>
          <textarea className="input" rows={2} value={notes[q.i] || ''} onChange={e => setNotes({ ...notes, [q.i]: e.target.value })} placeholder="Bullet points for your answer" />
        </div>
      ))}
      <Note>Also prepare a 5-minute talk on your CSIR project with 4–6 slides. Many programs ask for one.</Note>
    </>
  );
}
