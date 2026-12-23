import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, House, PiggyBank, Plane, Plus, Receipt, ShieldCheck, Sparkles, Target, Trash2, TrendingUp, Wallet } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../../data/corner';
import { useLocalStorage } from '../../hooks';
import { burst, inr, numOr, parseDate, uid } from '../../lib/utils';
import { useToast } from '../Toast';
import { useUsdRate } from './Money';
import { ChipSelect, Empty, Field, InfoRow, Pill, Result, Ring, Tabs } from './shared';

const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

function Expenses() {
  const [items, setItems] = useLocalStorage('expenses', []);
  const [limit, setLimit] = useLocalStorage('monthlyLimit', 10000);
  const [amt, setAmt] = useState(''); const [cat, setCat] = useState('food'); const [note, setNote] = useState('');
  const toast = useToast();
  const list = Array.isArray(items) ? items : [];
  const mk = monthKey();
  const month = list.filter(e => e.date?.startsWith(mk));
  const spent = month.reduce((a, e) => a + e.amount, 0);
  const byCat = EXPENSE_CATEGORIES.map(c => ({ ...c, total: month.filter(e => e.cat === c.id).reduce((a, e) => a + e.amount, 0) })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);
  const lim = numOr(limit, 0);
  const add = () => {
    const a = parseFloat(amt);
    if (!a || a <= 0) return toast('Enter an amount', Wallet);
    const d = new Date();
    setItems([{ id: uid(), amount: a, cat, note: note.trim(), date: `${mk}-${String(d.getDate()).padStart(2, '0')}` }, ...list]);
    setAmt(''); setNote('');
  };
  return (
    <>
      <div className="spend-hero">
        <Ring value={lim ? spent / lim : 0} size={118} color={lim && spent > lim ? '#ff7b8f' : undefined}>
          <b className="ring-big sm">{inr(spent)}</b>
          <small>this month</small>
        </Ring>
        <div className="grow">
          <div className="field">
            <label htmlFor="limit">Monthly limit (₹)</label>
            <input id="limit" className="input" type="number" inputMode="decimal" value={limit} onChange={e => setLimit(e.target.value)} />
          </div>
          <p className={lim && spent > lim ? 'warn-line' : 'muted-line'}>{lim ? (spent > lim ? `${inr(spent - lim)} over the limit` : `${inr(lim - spent)} left`) : 'Set a limit'}</p>
        </div>
      </div>
      <div className="row">
        <input className="input amount" type="number" inputMode="decimal" value={amt} onChange={e => setAmt(e.target.value)} placeholder="₹ Amount" />
        <input className="input" value={note} onChange={e => setNote(e.target.value)} placeholder="What for?" />
      </div>
      <div className="mt-sm"><ChipSelect options={EXPENSE_CATEGORIES} value={cat} onChange={setCat} /></div>
      <button className="btn primary block mt-sm" onClick={add}><Plus size={18} />Add expense</button>

      {byCat.length > 0 && <>
        <div className="mini-head">Where it went</div>
        <div className="stack big">{byCat.map(c => <motion.i key={c.id} initial={{ width: 0 }} animate={{ width: `${(c.total / spent) * 100}%` }} style={{ background: c.color }} />)}</div>
        <div className="cat-list">
          {byCat.map(c => <div key={c.id}><span className="dot" style={{ background: c.color }} />{c.label}<b>{inr(c.total)}</b><small>{Math.round((c.total / spent) * 100)}%</small></div>)}
        </div>
      </>}

      <div className="mini-head">Recent</div>
      {!month.length && <Empty icon={Receipt}>No expenses this month yet.</Empty>}
      <AnimatePresence initial={false}>
        {month.slice(0, 30).map(e => {
          const c = EXPENSE_CATEGORIES.find(x => x.id === e.cat) || EXPENSE_CATEGORIES[5];
          return (
            <motion.div key={e.id} layout className="list-item" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -60 }}>
              <span className="cat-dot" style={{ background: c.color }} />
              <div className="grow"><b>{e.note || c.label}</b><small>{c.label} · {parseDate(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</small></div>
              <b className="amount-out">{inr(e.amount)}</b>
              <button className="del" onClick={() => setItems(list.filter(x => x.id !== e.id))} aria-label="Delete"><Trash2 size={15} /></button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </>
  );
}

function Fund() {
  const { rate } = useUsdRate();
  const [fund, setFund] = useLocalStorage('usFund', { target: 500000, saved: 0, history: [] });
  const [amt, setAmt] = useState('');
  const toast = useToast();
  const f = { target: 500000, saved: 0, history: [], ...fund };
  const pct = f.target ? f.saved / f.target : 0;
  const add = sign => {
    const a = parseFloat(amt);
    if (!a || a <= 0) return toast('Enter an amount', PiggyBank);
    const saved = Math.max(0, f.saved + sign * a);
    setFund({ ...f, saved, history: [{ id: uid(), amount: sign * a, date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }, ...f.history].slice(0, 40) });
    setAmt('');
    if (sign > 0 && saved >= f.target && f.saved < f.target) burst({ particleCount: 180 });
    else if (sign > 0) toast('Saved! One step closer to the PhD dream', Plane);
  };
  const milestones = [0.25, 0.5, 0.75, 1];
  return (
    <>
      <div className="fund-card">
        <Plane size={22} className="fund-plane" style={{ left: `calc(18px + (100% - 58px) * ${Math.min(pct, 1)})` }} />
        <div className="fund-track"><motion.i animate={{ width: `${Math.min(pct, 1) * 100}%` }} /></div>
        <div className="fund-marks">{milestones.map(m => <span key={m} className={pct >= m ? 'on' : ''}>{m * 100}%</span>)}</div>
        <div className="fund-nums">
          <div><small>Saved</small><b>{inr(f.saved)}</b><span>≈ ${Math.round(f.saved / rate).toLocaleString('en-US')}</span></div>
          <div className="r"><small>Goal</small><b>{inr(f.target)}</b><span>≈ ${Math.round(f.target / rate).toLocaleString('en-US')}</span></div>
        </div>
      </div>
      <Field label="Goal amount (₹)" id="fund-target" type="number" inputMode="decimal" value={f.target} onChange={e => setFund({ ...f, target: numOr(e.target.value) })} hint="For flights, deposits, first months of living, or anything for the dream" />
      <div className="row">
        <input className="input" type="number" inputMode="decimal" value={amt} onChange={e => setAmt(e.target.value)} placeholder="₹ Amount" />
        <button className="btn ghost sm fit" onClick={() => add(-1)}>Withdraw</button>
        <button className="btn primary sm fit" onClick={() => add(1)}><Plus size={16} />Save</button>
      </div>
      <div className="mini-head">History</div>
      {!f.history.length && <Empty icon={PiggyBank}>Every rupee saved is a step closer.</Empty>}
      {f.history.map(h => (
        <div key={h.id} className="list-item slim">
          <span className="cat-dot" style={{ background: h.amount > 0 ? '#7fdcae' : '#ff7b8f' }} />
          <div className="grow"><b>{h.amount > 0 ? 'Saved' : 'Withdrawn'}</b><small>{h.date}</small></div>
          <b className="amount-out" style={{ color: h.amount > 0 ? '#7fdcae' : '#ff7b8f' }}>{h.amount > 0 ? '+' : '−'}{inr(Math.abs(h.amount))}</b>
        </div>
      ))}
    </>
  );
}

function Planner() {
  const [inc, setInc] = useState(''); const [exp, setExp] = useState('');
  const [r, setR] = useState(null);
  const toast = useToast();
  const calc = () => {
    const income = parseFloat(inc), e = parseFloat(exp);
    if (isNaN(income) || isNaN(e) || income <= 0) return toast('Enter valid numbers', Wallet);
    const savings = income - e;
    let s;
    if (savings >= income * 0.2) s = ['Excellent saving habit', '#7fdcae', 'You’re managing money beautifully. Keep this balance.'];
    else if (savings > 0) s = ['Good, but can improve', '#ffc27a', 'Small adjustments can increase your future comfort.'];
    else s = ['Overspending detected', '#ff7b8f', 'It’s okay. Awareness is the first step to control.'];
    setR({ id: Date.now(), income, e, savings, rate: (savings / income) * 100, s, expPct: Math.min(100, (e / income) * 100) });
  };
  return (
    <>
      <Field label="Monthly income or allowance (₹)" id="income" type="number" inputMode="decimal" placeholder="40000" value={inc} onChange={e => setInc(e.target.value)} />
      <Field label="Monthly expenses (₹)" id="expenses" type="number" inputMode="decimal" placeholder="25000" value={exp} onChange={e => setExp(e.target.value)} />
      <button className="btn primary block" onClick={calc}>Analyze my budget</button>
      {r && (
        <Result id={r.id}>
          <div className="big-stat">
            <div className="v">{inr(Math.max(0, r.savings))}</div>
            <div className="u">saved each month ({r.rate.toFixed(1)}%)</div>
            <Pill color={r.s[1]} icon={TrendingUp}>{r.s[0]}</Pill>
            <div className="stack">
              <motion.i initial={{ width: 0 }} animate={{ width: `${r.expPct}%` }} style={{ background: '#ff8fab' }} />
              <motion.i initial={{ width: 0 }} animate={{ width: `${100 - r.expPct}%` }} style={{ background: '#7fdcae' }} />
            </div>
          </div>
          <InfoRow icon={House} label="NEEDS (50%)" color="#9fd6ff">Up to {inr(r.income * 0.5)}</InfoRow>
          <InfoRow icon={Sparkles} label="WANTS (30%)" color="#ff8fab">Up to {inr(r.income * 0.3)}</InfoRow>
          <InfoRow icon={Target} label="SAVINGS (20%)" color="#7fdcae">At least {inr(r.income * 0.2)}</InfoRow>
          <InfoRow icon={ShieldCheck} label="EMERGENCY FUND" color="#f2c48d">{inr(r.e * 3)} (3 months of safety)</InfoRow>
          {r.savings > 0 && <InfoRow icon={Plane} label="PHD ABROAD FUND" color="#d3b4ff">Saving {inr(r.savings)} a month grows to {inr(r.savings * 12)} in a year</InfoRow>}
          <p className="serif-note">{r.s[2]}</p>
        </Result>
      )}
    </>
  );
}

export default function Budget() {
  const [tab, setTab] = useState('exp');
  return (
    <>
      <Tabs tabs={[{ id: 'exp', label: 'Expenses', icon: Receipt }, { id: 'fund', label: 'Abroad fund', icon: PiggyBank }, { id: 'plan', label: 'Planner', icon: Check }]} value={tab} onChange={setTab} />
      {tab === 'exp' && <Expenses />}
      {tab === 'fund' && <Fund />}
      {tab === 'plan' && <Planner />}
    </>
  );
}
