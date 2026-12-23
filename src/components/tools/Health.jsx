import { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplet, Flame, Heart, Moon, Scale, ShieldCheck, Sprout, Sun, Sunset } from 'lucide-react';
import { PERSON } from '../../data/content';
import { burst, diffYMD, dkey, lastDays, shortDay, vibrate } from '../../lib/utils';
import { useLocalStorage } from '../../hooks';
import { useToast } from '../Toast';
import { Bars, Chips, Field, InfoRow, Note, Pill, Result, Tabs } from './shared';

function Bmi() {
  const [w, setW] = useState(''); const [h, setH] = useState('');
  const [r, setR] = useState(null);
  const toast = useToast();
  const calc = () => {
    const weight = parseFloat(w), heightCm = parseFloat(h);
    if (!weight || !heightCm) return toast('Please enter both weight and height', Scale);
    const hm = heightCm / 100, bmi = weight / (hm * hm);
    let c;
    if (bmi < 18.5) c = ['Underweight range', '#6ec6ff', 'Your body may need a little extra nourishment and rest.', 'Include warm meals, nuts and fruits, and keep a regular sleep routine.', 'Low energy or nutrient gaps, easily managed with care.'];
    else if (bmi < 25) c = ['Healthy and balanced', '#7fdcae', 'You are in a healthy range, absolutely glowing.', 'Maintain your routine, hydration and joyful movement.', 'Minimal health risk.'];
    else if (bmi < 30) c = ['Slightly above ideal', '#ffc27a', 'Your beauty is unchanged. Small habits create big balance.', 'Gentle walks, mindful meals and good sleep help greatly.', 'Mild metabolic strain if ignored.'];
    else c = ['High BMI range', '#ff7b8f', 'Your worth is infinite. Health is about care, not criticism.', 'Focus on consistency, hydration and stress reduction.', 'Higher long-term risk if unmanaged.'];
    const age = diffYMD(PERSON.birthDate, new Date()).y;
    setR({
      bmi, c, id: Date.now(),
      min: (18.5 * hm * hm).toFixed(1), max: (24.9 * hm * hm).toFixed(1),
      cal: Math.round(10 * weight + 6.25 * heightCm - 5 * age - 161),
      water: (weight * 0.033).toFixed(1),
      pos: Math.max(0, Math.min(100, ((bmi - 15) / 25) * 100))
    });
  };
  return (
    <>
      <div className="row">
        <Field label="Weight (kg)" id="weight" type="number" inputMode="decimal" placeholder="55" value={w} onChange={e => setW(e.target.value)} />
        <Field label="Height (cm)" id="height" type="number" inputMode="decimal" placeholder="160" value={h} onChange={e => setH(e.target.value)} />
      </div>
      <button className="btn primary block" onClick={calc}>Calculate BMI</button>
      {r && (
        <Result id={r.id}>
          <div className="big-stat">
            <div className="v">{r.bmi.toFixed(1)}</div><div className="u">Body Mass Index</div>
            <Pill color={r.c[1]} icon={Heart}>{r.c[0]}</Pill>
            <div className="gauge"><motion.i initial={{ left: '0%' }} animate={{ left: `${r.pos}%` }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} /></div>
            <div className="gauge-lbl"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>
          </div>
          <p className="serif-note">{r.c[2]}</p>
          <InfoRow icon={Scale} label="HEALTHY WEIGHT RANGE">{r.min} to {r.max} kg</InfoRow>
          <InfoRow icon={Flame} label="RESTING ENERGY NEED" color="#ffbf9d">About {r.cal} kcal per day</InfoRow>
          <InfoRow icon={Droplet} label="WATER SUGGESTION" color="#9fd6ff">About {r.water} litres per day</InfoRow>
          <InfoRow icon={Sprout} label="SELF-CARE TIP" color="#9de8c9">{r.c[3]}</InfoRow>
          <InfoRow icon={ShieldCheck} label="HEALTH INSIGHT" color="#d3b4ff">{r.c[4]}</InfoRow>
          <Note>A wellness guide, not a medical diagnosis.</Note>
        </Result>
      )}
      <div className="mini-head">Beauty and wellness</div>
      <Chips items={['Warm lemon water daily', 'Sleep 7 to 9 hours', 'Yoga for inner peace', 'Berries and nuts for hair', 'Smile often']} />
    </>
  );
}

export function waterToday() {
  try {
    const w = JSON.parse(localStorage.getItem('waterLog')) || {};
    const goal = JSON.parse(localStorage.getItem('waterGoal')) || 8;
    return { count: w[dkey()] || 0, goal };
  } catch { return { count: 0, goal: 8 }; }
}

function Water() {
  const [log, setLog] = useLocalStorage('waterLog', {});
  const [goal, setGoal] = useLocalStorage('waterGoal', 8);
  const [w, setW] = useState('');
  const today = dkey();
  const count = log[today] || 0;
  const add = n => {
    const next = Math.max(0, count + n);
    setLog({ ...log, [today]: next });
    if (n > 0) vibrate(10);
    if (n > 0 && next === goal) burst({ particleCount: 90, colors: ['#7cc7ff', '#bfe6ff', '#ffffff', '#ff8fab'] });
  };
  const fromWeight = () => {
    const weight = parseFloat(w); if (!weight) return;
    setGoal(Math.max(6, Math.round((weight * 0.033 + 0.3) / 0.25)));
  };
  const week = lastDays(7).map(d => ({ label: shortDay(d), value: log[dkey(d)] || 0, hl: dkey(d) === today }));
  const pct = Math.min(1, count / goal);

  return (
    <>
      <div className="water-stage">
        <div className="bottle">
          <motion.div className="bottle-fill" animate={{ height: `${pct * 100}%` }} transition={{ type: 'spring', stiffness: 80, damping: 15 }}>
            <span className="wave" />
          </motion.div>
          <div className="bottle-text"><b>{count}</b><span>of {goal} glasses</span></div>
        </div>
        <div className="water-side">
          <p className="serif-lg">{count >= goal ? 'Goal reached, glowing girl!' : `${goal - count} more to go`}</p>
          <p className="muted-sm">{(count * 0.25).toFixed(2)} L of {(goal * 0.25).toFixed(1)} L today</p>
          <div className="row">
            <button className="btn ghost sm fit" onClick={() => add(-1)} aria-label="Remove a glass">−</button>
            <button className="btn primary sm" onClick={() => add(1)}><Droplet size={16} fill="currentColor" />Add a glass</button>
          </div>
        </div>
      </div>
      <div className="mini-head">This week</div>
      <div className="card chart-card"><Bars data={week} /></div>
      <div className="mini-head">Personal goal</div>
      <div className="row">
        <input className="input" type="number" inputMode="decimal" value={w} onChange={e => setW(e.target.value)} placeholder="Your weight (kg)" />
        <button className="btn ghost sm fit" onClick={fromWeight}>Set goal</button>
      </div>
      <div className="mini-head">Gentle hydration plan</div>
      <InfoRow icon={Sun} label="MORNING" color="#f2c48d">{Math.round(goal * 0.35)} glasses</InfoRow>
      <InfoRow icon={Sunset} label="AFTERNOON" color="#ffbf9d">{Math.round(goal * 0.4)} glasses</InfoRow>
      <InfoRow icon={Moon} label="EVENING" color="#d3b4ff">{goal - Math.round(goal * 0.35) - Math.round(goal * 0.4)} glasses</InfoRow>
      <div className="mini-head">Quick hydration check</div>
      <div className="card legend-card">
        <div><span className="dot" style={{ background: '#f4e27a' }} />Light yellow: perfect hydration</div>
        <div><span className="dot" style={{ background: '#e6a23c' }} />Dark yellow: drink more water</div>
        <div><span className="dot" style={{ background: '#f5f5f0' }} />Almost clear: well hydrated</div>
      </div>
      <Note icon={Heart}>Coconut water, lemon water, fruits and soups count too.</Note>
    </>
  );
}

const fmtT = d => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
function Sleep() {
  const [mode, setMode] = useState('wake');
  const [wake, setWake] = useState('07:00');
  const now = new Date();
  let times;
  if (mode === 'wake') {
    const [h, m] = wake.split(':').map(Number);
    const w = new Date(); w.setHours(h, m, 0, 0);
    times = [6, 5, 4].map(c => ({ c, t: new Date(w.getTime() - (c * 90 + 15) * 6e4) }));
  } else {
    times = [4, 5, 6].map(c => ({ c, t: new Date(now.getTime() + (c * 90 + 15) * 6e4) }));
  }
  return (
    <>
      <div className="seg">
        <button className={mode === 'wake' ? 'on' : ''} onClick={() => setMode('wake')}>I want to wake at…</button>
        <button className={mode === 'now' ? 'on' : ''} onClick={() => setMode('now')}>Sleeping now</button>
      </div>
      {mode === 'wake' && <Field label="Wake-up time" id="wake" type="time" value={wake} onChange={e => setWake(e.target.value)} />}
      <p className="tool-intro">{mode === 'wake' ? 'Try to fall asleep at one of these times:' : 'Set your alarm for one of these times:'}</p>
      <div className="sleep-grid">
        {times.map(({ c, t }, i) => (
          <div key={c} className={`sleep-card${i === 0 ? ' best' : ''}`}>
            <b>{fmtT(t)}</b>
            <span>{c} cycles · {(c * 1.5).toFixed(1)} h</span>
            {i === 0 && <em>{mode === 'wake' ? 'Best' : 'Shortest'}</em>}
          </div>
        ))}
      </div>
      <Note icon={Moon}>Sleep runs in roughly 90-minute cycles. Waking between cycles feels fresher. Includes about 15 minutes to fall asleep.</Note>
    </>
  );
}

export default function Health() {
  const [tab, setTab] = useState('water');
  return (
    <>
      <Tabs tabs={[{ id: 'water', label: 'Water', icon: Droplet }, { id: 'bmi', label: 'BMI', icon: Scale }, { id: 'sleep', label: 'Sleep', icon: Moon }]} value={tab} onChange={setTab} />
      {tab === 'bmi' && <Bmi />}
      {tab === 'water' && <Water />}
      {tab === 'sleep' && <Sleep />}
    </>
  );
}
