import { useEffect, useState } from 'react';
import { ArrowDownUp, Clock, DollarSign, Home, Mail, RefreshCw } from 'lucide-react';
import { US_CLOCKS } from '../../data/corner';
import { useLocalStorage, useNow } from '../../hooks';
import { inr, numOr } from '../../lib/utils';
import { InfoRow, Note, StatGrid, Tabs } from './shared';

const FALLBACK_RATE = 85;

export function useUsdRate() {
  const [stored, setStored] = useLocalStorage('usdRate', null);
  const [loading, setLoading] = useState(false);
  const fresh = stored && Date.now() - stored.at < 12 * 36e5;
  const refresh = async () => {
    setLoading(true);
    try {
      const r = await fetch('https://open.er-api.com/v6/latest/USD');
      const j = await r.json();
      if (j?.rates?.INR) setStored({ rate: j.rates.INR, at: Date.now() });
    } catch { /* offline: keep last known */ }
    setLoading(false);
  };
  useEffect(() => { if (!fresh) refresh(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  return { rate: stored?.rate || FALLBACK_RATE, at: stored?.at, live: !!stored, loading, refresh };
}

const tzTime = (d, tz, opts = {}) => d.toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', ...opts });
const tzHour = (d, tz) => parseInt(d.toLocaleString('en-US', { timeZone: tz, hour: 'numeric', hour12: false })) % 24;
const tzDay = (d, tz) => d.toLocaleDateString('en-US', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short' });

function Convert() {
  const { rate, at, live, loading, refresh } = useUsdRate();
  const [usd, setUsd] = useState('100');
  const [dir, setDir] = useState('usd');
  const [inrVal, setInr] = useState('');
  const u = dir === 'usd' ? numOr(usd) : numOr(inrVal) / rate;
  const r = dir === 'usd' ? numOr(usd) * rate : numOr(inrVal);
  const quick = [[90, 'Application fee'], [250, 'TOEFL (approx.)'], [1500, 'Monthly rent (approx.)'], [30000, 'Yearly tuition (example)']];
  return (
    <>
      <div className="fx-card">
        <div className="fx-row">
          <span className="fx-cur">USD</span>
          {dir === 'usd'
            ? <input className="fx-input" type="number" inputMode="decimal" value={usd} onChange={e => setUsd(e.target.value)} aria-label="US dollars" />
            : <b className="fx-out">${u.toLocaleString('en-US', { maximumFractionDigits: 2 })}</b>}
        </div>
        <button className="fx-swap" onClick={() => { setDir(dir === 'usd' ? 'inr' : 'usd'); if (dir === 'usd') setInr(String(Math.round(r))); else setUsd(String(Math.round(u * 100) / 100)); }} aria-label="Swap">
          <ArrowDownUp size={18} />
        </button>
        <div className="fx-row">
          <span className="fx-cur">INR</span>
          {dir === 'inr'
            ? <input className="fx-input" type="number" inputMode="decimal" value={inrVal} onChange={e => setInr(e.target.value)} aria-label="Indian rupees" />
            : <b className="fx-out">{inr(r)}</b>}
        </div>
      </div>
      <div className="fx-meta">
        <span>1 USD = ₹{rate.toFixed(2)} {live ? `· updated ${new Date(at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : '· offline estimate'}</span>
        <button onClick={refresh} aria-label="Refresh rate"><RefreshCw size={14} className={loading ? 'spin' : ''} /></button>
      </div>
      <div className="mini-head">Quick conversions</div>
      {quick.map(([v, l]) => <InfoRow key={l} icon={DollarSign} label={l.toUpperCase()} color="#7fdcae">${v.toLocaleString('en-US')} ≈ {inr(v * rate)}</InfoRow>)}
    </>
  );
}

function Clocks() {
  const now = useNow(1000);
  const ny = tzHour(now, 'America/New_York');
  const goodToEmail = ny >= 8 && ny <= 11;
  return (
    <>
      <div className="clock-card home">
        <div><small>India (IST)</small><b>{tzTime(now, 'Asia/Kolkata', { second: '2-digit' })}</b><span>{tzDay(now, 'Asia/Kolkata')}</span></div>
      </div>
      {US_CLOCKS.map(c => {
        const h = tzHour(now, c.tz);
        const day = h >= 7 && h < 19;
        return (
          <div className="clock-card" key={c.tz}>
            <div><small>{c.city}</small><b>{tzTime(now, c.tz)}</b><span>{tzDay(now, c.tz)}</span></div>
            <span className={`clock-badge ${day ? 'day' : 'night'}`}>{day ? 'Daytime' : 'Night'}</span>
          </div>
        );
      })}
      <div className={`email-hint${goodToEmail ? ' good' : ''}`}>
        <Mail size={18} />
        <div>
          <b>{goodToEmail ? 'Great time to email US professors now' : 'Best time to email professors'}</b>
          <span>Their morning (8 to 11 am Eastern) is usually evening or night in India. Emails sent then land at the top of their inbox.</span>
        </div>
      </div>
    </>
  );
}

const COST_FIELDS = [
  ['rent', 'Rent (shared)', 900],
  ['food', 'Groceries and food', 350],
  ['transport', 'Transport', 80],
  ['phone', 'Phone and internet', 50],
  ['insurance', 'Health insurance', 150],
  ['misc', 'Personal and fun', 150]
];

function Living() {
  const { rate } = useUsdRate();
  const [c, setC] = useLocalStorage('usCosts', Object.fromEntries(COST_FIELDS.map(([k, , v]) => [k, v])));
  const [tuition, setTuition] = useLocalStorage('usTuition', 35000);
  const monthly = COST_FIELDS.reduce((a, [k]) => a + numOr(c[k]), 0);
  const yearly = monthly * 12 + numOr(tuition);
  return (
    <>
      <p className="tool-intro">Estimate your yearly budget. Defaults are rough examples; adjust them for your city.</p>
      {COST_FIELDS.map(([k, l]) => (
        <div className="cost-row" key={k}>
          <label htmlFor={`cost-${k}`}>{l}</label>
          <div className="cost-input"><span>$</span><input id={`cost-${k}`} type="number" inputMode="decimal" value={c[k]} onChange={e => setC({ ...c, [k]: e.target.value })} /><em>/mo</em></div>
        </div>
      ))}
      <div className="cost-row">
        <label htmlFor="tuition">Tuition per year</label>
        <div className="cost-input"><span>$</span><input id="tuition" type="number" inputMode="decimal" value={tuition} onChange={e => setTuition(e.target.value)} /><em>/yr</em></div>
      </div>
      <StatGrid items={[
        { label: 'Living / month', value: `$${monthly.toLocaleString('en-US')}` },
        { label: 'In rupees', value: inr(monthly * rate) },
        { label: 'Total / year', value: `$${Math.round(yearly).toLocaleString('en-US')}`, color: '#f2c48d' },
        { label: 'In rupees', value: `₹${(yearly * rate / 1e5).toFixed(1)}L`, color: '#f2c48d' }
      ]} />
      <Note icon={Home}>Assistantships (TA / RA) can waive tuition and pay a stipend. Always ask programs about funding.</Note>
    </>
  );
}

const TABS = [
  { id: 'fx', label: 'USD ↔ INR', icon: DollarSign },
  { id: 'clock', label: 'Time zones', icon: Clock },
  { id: 'cost', label: 'Living cost', icon: Home }
];

export default function Money() {
  const [tab, setTab] = useState('fx');
  return (
    <>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'fx' && <Convert />}
      {tab === 'clock' && <Clocks />}
      {tab === 'cost' && <Living />}
    </>
  );
}
