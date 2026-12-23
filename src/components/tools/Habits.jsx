import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import { DEFAULT_HABITS } from '../../data/corner';
import { useLocalStorage } from '../../hooks';
import { burst, dkey, lastDays, shortDay, uid, vibrate } from '../../lib/utils';
import { Ring } from './shared';

export function habitsToday() {
  try {
    const habits = JSON.parse(localStorage.getItem('habits')) || DEFAULT_HABITS;
    const log = JSON.parse(localStorage.getItem('habitLog')) || {};
    const today = log[dkey()] || [];
    return { done: habits.filter(h => today.includes(h.id)).length, total: habits.length };
  } catch { return { done: 0, total: DEFAULT_HABITS.length }; }
}

function streakOf(id, log) {
  let s = 0;
  for (let i = 0; i < 400; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const has = (log[dkey(d)] || []).includes(id);
    if (has) s++; else if (i > 0) break;
  }
  return s;
}

export default function Habits() {
  const [habits, setHabits] = useLocalStorage('habits', DEFAULT_HABITS);
  const [log, setLog] = useLocalStorage('habitLog', {});
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState('');
  const list = Array.isArray(habits) ? habits : DEFAULT_HABITS;
  const days = lastDays(7);
  const today = dkey();
  const todayDone = log[today] || [];
  const doneCount = list.filter(h => todayDone.includes(h.id)).length;

  const toggle = (id, key = today) => {
    const cur = log[key] || [];
    const next = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id];
    setLog({ ...log, [key]: next });
    vibrate(8);
    if (key === today && !cur.includes(id) && list.every(h => next.includes(h.id))) burst({ particleCount: 120 });
  };
  const add = () => { if (!name.trim()) return; setHabits([...list, { id: uid(), name: name.trim() }]); setName(''); };

  return (
    <>
      <div className="habit-hero">
        <Ring value={list.length ? doneCount / list.length : 0} size={112}>
          <b className="ring-big">{doneCount}/{list.length}</b>
          <small>today</small>
        </Ring>
        <div className="grow">
          <b className="serif-lg">{doneCount === list.length && list.length ? 'Perfect day!' : doneCount ? 'Keep going, love' : 'Small steps, big dreams'}</b>
          <p className="muted-sm">Tap a habit when you finish it. Tap the little circles to fill in past days.</p>
        </div>
      </div>

      <div className="habit-days"><span />{days.map(d => <small key={dkey(d)} className={dkey(d) === today ? 'today' : ''}>{shortDay(d)}</small>)}</div>
      {list.map(h => {
        const done = todayDone.includes(h.id);
        const streak = streakOf(h.id, log);
        return (
          <div className={`habit${done ? ' done' : ''}`} key={h.id}>
            <motion.button className="habit-main" whileTap={{ scale: 0.97 }} onClick={() => toggle(h.id)}>
              <span className="box">{done && <Check size={14} strokeWidth={3} />}</span>
              <span className="grow">{h.name}</span>
              {streak > 1 && <span className="streak"><Flame size={13} />{streak}</span>}
            </motion.button>
            <div className="habit-week">
              <span />
              {days.map(d => {
                const k = dkey(d);
                return <button key={k} className={(log[k] || []).includes(h.id) ? 'on' : ''} onClick={() => toggle(h.id, k)} aria-label={`${h.name} on ${k}`} />;
              })}
            </div>
            {edit && <button className="del habit-del" onClick={() => setHabits(list.filter(x => x.id !== h.id))} aria-label="Delete habit"><Trash2 size={15} /></button>}
          </div>
        );
      })}

      <div className="row mt-sm">
        <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="New habit, e.g. Meditate 10 min" onKeyDown={e => e.key === 'Enter' && add()} />
        <button className="icon-btn big" onClick={add} aria-label="Add habit"><Plus size={20} /></button>
      </div>
      <button className="btn ghost sm block mt-sm" onClick={() => setEdit(!edit)}>{edit ? 'Done editing' : 'Edit habits'}</button>
    </>
  );
}
