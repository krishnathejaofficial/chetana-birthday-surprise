import { useEffect, useRef } from 'react';
import { Coffee, Pause, Play, RotateCcw, SkipForward, Target } from 'lucide-react';
import { useLocalStorage, useNow } from '../../hooks';
import { chime, dkey, lastDays, pad, shortDay, vibrate } from '../../lib/utils';
import { useToast } from '../Toast';
import { Bars, ChipSelect, Ring, StatGrid } from './shared';

export const MODES = {
  focus: { label: 'Focus', min: 25 },
  short: { label: 'Short break', min: 5 },
  long: { label: 'Long break', min: 15 }
};
const SUBJECTS = ['Molecular biology', 'Genetics', 'Biochemistry', 'Microbiology', 'GRE / TOEFL', 'Research reading', 'Other'];

/** Shared timer state: { mode, endAt, remaining, running, subject, mins } */
export function readTimer() {
  try { return JSON.parse(localStorage.getItem('focusTimer')) || null; } catch { return null; }
}

export function focusStreak(log) {
  let s = 0;
  for (let d = new Date(); ; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)) {
    if ((log[dkey(d)] || 0) > 0) s++;
    else if (dkey(d) !== dkey()) break; // today may still be empty
    if (s > 365) break;
  }
  return s;
}

export default function Focus() {
  const toast = useToast();
  const now = useNow(250);
  const [log, setLog] = useLocalStorage('focusLog', {});
  const [durations, setDurations] = useLocalStorage('focusDurations', { focus: 25, short: 5, long: 15 });
  const [t, setT] = useLocalStorage('focusTimer', { mode: 'focus', running: false, remaining: 25 * 60, subject: SUBJECTS[0], count: 0 });

  const total = (durations[t.mode] || MODES[t.mode].min) * 60;
  const remaining = t.running ? Math.max(0, Math.round((t.endAt - now.getTime()) / 1000)) : t.remaining;

  // completion (also catches sessions that ended while the sheet was closed)
  const handled = useRef(null);
  useEffect(() => {
    if (!t.running || remaining > 0 || handled.current === t.endAt) return;
    handled.current = t.endAt;
    chime(); vibrate([200, 100, 200]);
    if (t.mode === 'focus') {
      const mins = durations.focus || 25;
      const k = dkey(new Date(t.endAt));
      setLog(l => ({ ...l, [k]: (l[k] || 0) + mins }));
      const count = (t.count || 0) + 1;
      const nextMode = count % 4 === 0 ? 'long' : 'short';
      toast(`Great focus! ${mins} minutes added. Take a break`, Coffee);
      setT({ ...t, mode: nextMode, running: false, remaining: (durations[nextMode] || MODES[nextMode].min) * 60, count });
    } else {
      toast('Break over. Ready to focus again?', Target);
      setT({ ...t, mode: 'focus', running: false, remaining: (durations.focus || 25) * 60 });
    }
  }, [remaining, t, durations, setLog, setT, toast]);

  const start = () => setT({ ...t, running: true, endAt: Date.now() + remaining * 1000 });
  const pause = () => setT({ ...t, running: false, remaining });
  const reset = () => setT({ ...t, running: false, remaining: total });
  const setMode = m => setT({ ...t, mode: m, running: false, remaining: (durations[m] || MODES[m].min) * 60 });
  const skip = () => setMode(t.mode === 'focus' ? 'short' : 'focus');
  const changeDur = (m, v) => {
    const n = Math.max(1, Math.min(120, parseInt(v) || 1));
    setDurations({ ...durations, [m]: n });
    if (t.mode === m && !t.running) setT({ ...t, remaining: n * 60 });
  };

  const days = lastDays(7);
  const week = days.map(d => ({ label: shortDay(d), value: log[dkey(d)] || 0, hl: dkey(d) === dkey() }));
  const weekTotal = week.reduce((a, b) => a + b.value, 0);
  const allTotal = Object.values(log).reduce((a, b) => a + b, 0);

  return (
    <>
      <div className="seg three">
        {Object.entries(MODES).map(([k, m]) => <button key={k} className={t.mode === k ? 'on' : ''} onClick={() => setMode(k)}>{m.label}</button>)}
      </div>

      <div className="timer-wrap">
        <Ring value={1 - remaining / total} size={220} stroke={12}>
          <div className="timer-time">{pad(Math.floor(remaining / 60))}:{pad(remaining % 60)}</div>
          <div className="timer-sub">{t.mode === 'focus' ? t.subject : 'Relax, stretch, sip water'}</div>
          <div className="timer-dots">{[0, 1, 2, 3].map(i => <i key={i} className={i < (t.count || 0) % 4 ? 'on' : ''} />)}</div>
        </Ring>
      </div>

      <div className="timer-ctl">
        <button className="icon-btn" onClick={reset} aria-label="Reset"><RotateCcw size={18} /></button>
        <button className="play-btn" onClick={t.running ? pause : start} aria-label={t.running ? 'Pause' : 'Start'}>
          {t.running ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" />}
        </button>
        <button className="icon-btn" onClick={skip} aria-label="Skip"><SkipForward size={18} /></button>
      </div>

      <div className="mini-head">What are you studying?</div>
      <ChipSelect options={SUBJECTS.map(s => ({ id: s, label: s }))} value={t.subject} onChange={s => setT({ ...t, subject: s })} />

      <div className="mini-head">Your focus this week</div>
      <StatGrid items={[
        { label: 'Today', value: `${log[dkey()] || 0}m` },
        { label: 'This week', value: `${(weekTotal / 60).toFixed(1)}h` },
        { label: 'Day streak', value: focusStreak(log) },
        { label: 'All time', value: `${Math.round(allTotal / 60)}h` }
      ]} />
      <div className="card chart-card"><Bars data={week} unit="m" /></div>

      <div className="mini-head">Timer lengths (minutes)</div>
      <div className="row">
        {Object.keys(MODES).map(m => (
          <div className="field" key={m}>
            <label htmlFor={`dur-${m}`}>{MODES[m].label}</label>
            <input id={`dur-${m}`} className="input" type="number" inputMode="numeric" value={durations[m]} onChange={e => changeDur(m, e.target.value)} />
          </div>
        ))}
      </div>
    </>
  );
}
