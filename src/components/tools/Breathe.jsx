import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { AFFIRMATIONS } from '../../data/corner';
import { vibrate } from '../../lib/utils';

const PATTERNS = {
  box: { label: 'Box', note: 'Focus and calm before exams', steps: [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 4, 0], ['Hold', 4, 0]] },
  relax: { label: '4-7-8', note: 'Helps you fall asleep', steps: [['Breathe in', 4, 1], ['Hold', 7, 1], ['Breathe out', 8, 0]] },
  calm: { label: 'Calm', note: 'Quick reset when stressed', steps: [['Breathe in', 4, 1], ['Breathe out', 6, 0]] }
};

export default function Breathe() {
  const [p, setP] = useState('box');
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const P = PATTERNS[p];
  const cycleLen = P.steps.reduce((a, s) => a + s[1], 0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  // derive the current step from elapsed seconds
  const cycles = Math.floor(elapsed / cycleLen);
  let t = elapsed % cycleLen, step = 0;
  while (t >= P.steps[step][1]) { t -= P.steps[step][1]; step++; }
  const left = P.steps[step][1] - t;
  const aff = cycles % AFFIRMATIONS.length;

  const prevStep = useRef(step);
  useEffect(() => { if (running && prevStep.current !== step) vibrate(15); prevStep.current = step; }, [step, running]);

  const choose = k => { setP(k); setRunning(false); setElapsed(0); };
  const [label, secs, expanded] = P.steps[step];

  return (
    <>
      <div className="seg three">{Object.entries(PATTERNS).map(([k, v]) => <button key={k} className={p === k ? 'on' : ''} onClick={() => choose(k)}>{v.label}</button>)}</div>
      <p className="tool-intro center">{P.note}</p>
      <div className="breathe-stage">
        <motion.div className="breathe-ring r3" animate={{ scale: running && expanded ? 1.25 : 0.85 }} transition={{ duration: running ? secs : 0.6, ease: 'easeInOut' }} />
        <motion.div className="breathe-ring r2" animate={{ scale: running && expanded ? 1.12 : 0.8 }} transition={{ duration: running ? secs : 0.6, ease: 'easeInOut' }} />
        <motion.div className="breathe-orb" animate={{ scale: running && expanded ? 1 : 0.62 }} transition={{ duration: running ? secs : 0.6, ease: 'easeInOut' }}>
          <b>{running ? label : 'Ready?'}</b>
          {running && <span>{left}</span>}
        </motion.div>
      </div>
      <div className="timer-ctl">
        <button className="play-btn" onClick={() => setRunning(!running)} aria-label={running ? 'Pause' : 'Start'}>
          {running ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" />}
        </button>
      </div>
      <p className="note">{cycles} {cycles === 1 ? 'cycle' : 'cycles'} completed</p>
      <motion.div key={aff} className="card glow affirm" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <small>Say it softly</small>
        <p>{AFFIRMATIONS[aff]}</p>
      </motion.div>
    </>
  );
}
