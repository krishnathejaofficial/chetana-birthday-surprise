import { useState } from 'react';
import { Check, IndianRupee, Plane, Stamp } from 'lucide-react';
import { CITY_COSTS, COUNTRIES, COUNTRY_GUIDES, INR_RATES } from '../../data/phd';
import { useLocalStorage } from '../../hooks';
import { Field, Note, ProgressBar, StatGrid, Tabs } from './shared';

function Visa() {
  const [c, setC] = useState('us');
  const [done, setDone] = useLocalStorage('visaDone', {});
  const v = COUNTRY_GUIDES[c].visa;
  const key = i => `${c}-${i}`;
  const count = v.steps.filter((_, i) => done[key(i)]).length;
  return (
    <>
      <div className="chips scroll-x">
        {COUNTRIES.map(x => <button key={x.id} className={`chip${c === x.id ? ' on' : ''}`} onClick={() => setC(x.id)}>{x.label}</button>)}
      </div>
      <div className="guide-block">
        <h5><Stamp size={15} />{v.name}</h5>
        <ProgressBar value={count / v.steps.length} />
      </div>
      {v.steps.map((s, i) => (
        <button key={s} className={`check-row${done[key(i)] ? ' done' : ''}`} onClick={() => setDone({ ...done, [key(i)]: !done[key(i)] })}>
          <span className="box">{done[key(i)] && <Check size={13} strokeWidth={3} />}</span><span>{s}</span>
        </button>
      ))}
      <div className="guide-block">
        <h5><Plane size={15} />Always keep ready</h5>
        <ul className="tick-list">
          <li>Passport valid for at least 6 months beyond your planned stay</li>
          <li>Offer / admission letter and funding letter</li>
          <li>Degree certificates, transcripts, test scores</li>
          <li>Passport photos in the country's required size</li>
        </ul>
      </div>
      <Note>Visa rules change often. Use the official embassy or immigration website for the current process and fees.</Note>
    </>
  );
}

function Costs() {
  const [city, setCity] = useState(CITY_COSTS[0].city);
  const [rates, setRates] = useLocalStorage('inrRates', INR_RATES);
  const [pay, setPay] = useState('');
  const c = CITY_COSTS.find(x => x.city === city);
  const income = parseFloat(pay) || c.pay;
  const spend = c.rent + c.other;
  const left = income - spend;
  const rate = rates[c.cur] || INR_RATES[c.cur];
  const inr = n => '₹' + Math.round(n * rate).toLocaleString('en-IN');
  return (
    <>
      <div className="field">
        <label htmlFor="city">City</label>
        <select id="city" className="input" value={city} onChange={e => { setCity(e.target.value); setPay(''); }}>
          {CITY_COSTS.map(x => <option key={x.city}>{x.city}</option>)}
        </select>
      </div>
      <div className="row">
        <Field label={`Monthly stipend (${c.cur}, after tax)`} id="pay" type="number" value={pay} onChange={e => setPay(e.target.value)} placeholder={String(c.pay)} />
        <Field label={`1 ${c.cur} = ₹`} id="rate" type="number" value={rate} onChange={e => setRates({ ...rates, [c.cur]: parseFloat(e.target.value) || INR_RATES[c.cur] })} />
      </div>
      <StatGrid items={[
        { label: 'Stipend', value: `${c.cur} ${income.toLocaleString()}` },
        { label: 'Rent (shared)', value: `${c.cur} ${c.rent.toLocaleString()}` },
        { label: 'Food, transport, etc.', value: `${c.cur} ${c.other.toLocaleString()}` }
      ]} />
      <div className={`answer${left < 0 ? ' warn' : ''}`}>
        <small>{left >= 0 ? 'Left each month' : 'Short each month'}</small>
        <b>{c.cur} {Math.abs(left).toLocaleString()}</b>
        <span><IndianRupee size={13} />{inr(Math.abs(left))} · stipend ≈ {inr(income)}</span>
      </div>
      <ProgressBar value={spend / income} color={left < 0 ? '#ff7b8f' : undefined} />
      <Note>Rough 2026 ballpark figures for a PhD student sharing a flat. Ask current students for the real numbers, and update the exchange rate.</Note>
    </>
  );
}

const TABS = [
  { id: 'visa', label: 'Visa checklist', icon: Stamp },
  { id: 'cost', label: 'Stipend vs costs', icon: IndianRupee }
];

export default function Abroad() {
  const [tab, setTab] = useState('visa');
  return (
    <>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'visa' && <Visa />}
      {tab === 'cost' && <Costs />}
    </>
  );
}
