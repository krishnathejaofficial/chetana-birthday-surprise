import { useEffect, useMemo, useState } from 'react';
import { CalendarHeart, Calendar, Check, Heart, History, Plus, Sparkles, Sprout, Trash2, Wallet } from 'lucide-react';
import { useLocalStorage } from '../../hooks';
import { DAY, addDays, dkey, fmtDate, parseDate, startOfDay } from '../../lib/utils';
import { useToast } from '../Toast';
import { ChipSelect, Empty, Field, InfoRow, Note, Pill, StatGrid, Tabs } from './shared';

const PHASES = {
  men: ['Menstrual', '#ff7b8f', 'Rest, warmth and iron-rich foods. A heat pad and herbal tea are your best friends.'],
  fol: ['Follicular', '#9de8c9', 'Energy is rising. Great days for new plans, workouts and tough study topics.'],
  ovu: ['Ovulation', '#f2c48d', 'Peak energy and confidence. Perfect for presentations and lab work.'],
  lut: ['Luteal', '#d3b4ff', 'Slow down a little. Magnesium-rich foods, gentle walks and early nights help.']
};
const SYMPTOMS = ['Cramps', 'Headache', 'Bloating', 'Tired', 'Mood swings', 'Acne', 'Back pain', 'Cravings', 'Feeling great'].map(s => ({ id: s, label: s }));

function useCycleData() {
  const [history, setHistory] = useLocalStorage('periodHistory', []);
  const [legacy, setLegacy] = useLocalStorage('lastPeriod', '');
  const [plen, setPlen] = useLocalStorage('periodLength', 5);
  const [manualLen, setManualLen] = useLocalStorage('cycleLength', 28);
  // migrate the single date saved by the older version into the history
  useEffect(() => {
    if (typeof legacy === 'string' && legacy) {
      setHistory(h => (Array.isArray(h) && h.includes(legacy) ? h : [...(Array.isArray(h) ? h : []), legacy].sort()));
      setLegacy(null);
    }
  }, [legacy, setHistory, setLegacy]);
  const list = useMemo(() => (Array.isArray(history) ? [...history].sort() : []), [history]);
  const gaps = list.slice(1).map((d, i) => Math.round((parseDate(d) - parseDate(list[i])) / DAY)).filter(g => g >= 18 && g <= 45);
  const avg = gaps.length ? Math.round(gaps.slice(-6).reduce((a, b) => a + b, 0) / Math.min(gaps.length, 6)) : (parseInt(manualLen) || 28);
  return { list, setHistory: v => setHistory(v), avg, gaps, plen: parseInt(plen) || 5, setPlen, manualLen, setManualLen };
}

function Today() {
  const { list, avg, plen } = useCycleData();
  const [symptoms, setSymptoms] = useLocalStorage('symptomLog', {});
  if (!list.length) return <Empty icon={CalendarHeart}>Log your last period start in the “Log” tab to see predictions.</Empty>;

  const L = avg, today = startOfDay(new Date());
  const last = parseDate(list[list.length - 1]);
  const since = Math.max(0, Math.round((today - last) / DAY));
  const cycleStart = addDays(last, Math.floor(since / L) * L);
  const day = Math.round((today - cycleStart) / DAY) + 1;
  const next = addDays(cycleStart, L);
  const ov = addDays(cycleStart, L - 14);
  const ovDay = L - 14;
  const phaseOf = n => (n <= plen ? 'men' : n < ovDay - 1 ? 'fol' : n <= ovDay + 1 ? 'ovu' : 'lut');
  const cur = PHASES[phaseOf(day)];
  const left = Math.round((next - today) / DAY);
  const upcoming = [0, 1, 2].map(i => addDays(next, i * L));
  const strip = Array.from({ length: 14 }, (_, i) => addDays(today, i - 3));
  const tk = dkey();

  return (
    <>
      <div className="big-stat">
        <div className="v">{left}</div>
        <div className="u">{left === 1 ? 'day' : 'days'} until your next period</div>
        <Pill color={cur[1]}>Day {day} · {cur[0]} phase</Pill>
        <div className="cal-strip">
          {strip.map(d => {
            const n = ((Math.round((d - cycleStart) / DAY) % L) + L) % L + 1;
            const ph = PHASES[phaseOf(n)];
            return (
              <div key={dkey(d)} className={`cal-day${dkey(d) === tk ? ' today' : ''}`}>
                <small>{d.toLocaleDateString('en-IN', { weekday: 'narrow' })}</small>
                <b style={{ background: ph[1] + (phaseOf(n) === 'men' || phaseOf(n) === 'ovu' ? 'cc' : '33') }}>{d.getDate()}</b>
              </div>
            );
          })}
        </div>
        <div className="legend">{Object.values(PHASES).map(p => <span key={p[0]}><span className="dot" style={{ background: p[1] }} />{p[0]}</span>)}</div>
      </div>
      <InfoRow icon={Heart} label="SELF-CARE FOR THIS PHASE" color={cur[1]}>{cur[2]}</InfoRow>
      <InfoRow icon={Sparkles} label="OVULATION (ESTIMATE)" color="#f2c48d">{fmtDate(ov)}</InfoRow>
      <InfoRow icon={Sprout} label="FERTILE WINDOW (ESTIMATE)" color="#9de8c9">{fmtDate(addDays(ov, -5))} to {fmtDate(addDays(ov, 1))}</InfoRow>
      <InfoRow icon={Calendar} label="NEXT 3 PERIODS" color="#ff8fab">{upcoming.map(d => fmtDate(d)).join(' · ')}</InfoRow>
      <div className="mini-head">How are you feeling today?</div>
      <ChipSelect multi options={SYMPTOMS} value={symptoms[tk] || []} onChange={v => setSymptoms({ ...symptoms, [tk]: v })} />
      <InfoRow icon={Wallet} label="PERIOD ESSENTIALS BUDGET" color="#ffbf9d">About ₹400 a month, plus ₹150 for comfort treats</InfoRow>
      <Note icon={Heart}>Predictions are estimates, not medical advice. Your body works beautifully.</Note>
    </>
  );
}

function Log() {
  const { list, setHistory, avg, gaps, plen, setPlen, manualLen, setManualLen } = useCycleData();
  const [date, setDate] = useState(dkey());
  const toast = useToast();
  const add = () => {
    if (!date) return;
    if (parseDate(date) > new Date()) return toast('That date is in the future', Calendar);
    if (list.includes(date)) return toast('Already logged', Check);
    setHistory([...list, date].sort());
    toast('Period start logged', Check);
  };
  return (
    <>
      <Field label="Period started on" id="p-start" type="date" value={date} onChange={e => setDate(e.target.value)} />
      <button className="btn primary block" onClick={add}><Plus size={18} />Log period start</button>
      <StatGrid items={[
        { label: 'Avg cycle', value: `${avg}d`, color: '#d3b4ff' },
        { label: 'Logged', value: list.length },
        { label: 'Shortest', value: gaps.length ? `${Math.min(...gaps)}d` : '–' },
        { label: 'Longest', value: gaps.length ? `${Math.max(...gaps)}d` : '–' }
      ]} />
      <div className="row mt-sm">
        <Field label="Cycle length if no history" id="cyc-len" type="number" inputMode="numeric" value={manualLen} onChange={e => setManualLen(e.target.value)} />
        <Field label="Period length" id="per-len" type="number" inputMode="numeric" value={plen} onChange={e => setPlen(e.target.value)} />
      </div>
      <div className="mini-head">History</div>
      {!list.length && <Empty icon={History}>Nothing logged yet.</Empty>}
      {[...list].reverse().map((d, i, arr) => {
        const prev = arr[i + 1];
        const gap = prev ? Math.round((parseDate(d) - parseDate(prev)) / DAY) : null;
        return (
          <div className="list-item" key={d}>
            <div className="icon-box" style={{ color: '#ff7b8f', background: '#ff7b8f1f' }}><CalendarHeart size={20} /></div>
            <div className="grow"><b>{fmtDate(parseDate(d))}</b><small>{gap ? `${gap}-day cycle` : 'First logged'}</small></div>
            <button className="del" onClick={() => setHistory(list.filter(x => x !== d))} aria-label="Delete"><Trash2 size={16} /></button>
          </div>
        );
      })}
    </>
  );
}

export default function Cycle() {
  const [tab, setTab] = useState('today');
  return (
    <>
      <Tabs tabs={[{ id: 'today', label: 'Today', icon: Heart }, { id: 'log', label: 'Log', icon: History }]} value={tab} onChange={setTab} />
      {tab === 'today' ? <Today /> : <Log />}
    </>
  );
}
