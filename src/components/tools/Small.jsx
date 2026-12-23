import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Cake, Calendar, FlaskConical, Globe, Heart, HeartPulse, Plane, RefreshCw, Share2, Sparkles } from 'lucide-react';
import { TIPS } from '../../data/content';
import { EXTRA_TIPS, HEALTH_TIPS_IDX, STUDY_TIPS_IDX, TIP_CATEGORIES } from '../../data/corner';
import { useLocalStorage } from '../../hooks';
import { DAY, diffYMD, fmt, parseDate, pick, startOfDay } from '../../lib/utils';
import { useToast } from '../Toast';
import { Field, InfoRow, Result } from './shared';

const POOL = {
  study: STUDY_TIPS_IDX.map(i => TIPS[i]),
  health: HEALTH_TIPS_IDX.map(i => TIPS[i]),
  research: EXTRA_TIPS.research,
  us: EXTRA_TIPS.us
};
const CAT_ICON = { study: BookOpen, research: FlaskConical, us: Plane, health: HeartPulse };
const ALL = Object.entries(POOL).flatMap(([cat, arr]) => arr.map(text => ({ cat, text })));

/** Same tip all day, changes daily. */
export function tipOfDay() {
  const d = new Date();
  const seed = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate();
  return ALL[seed % ALL.length];
}

export function Tips() {
  const [cat, setCat] = useState('all');
  const pool = cat === 'all' ? ALL : ALL.filter(t => t.cat === cat);
  const [i, setI] = useState(() => Math.max(0, ALL.indexOf(tipOfDay())));
  const [favs, setFavs] = useLocalStorage('favTips', []);
  const toast = useToast();
  const tip = pool[i % pool.length];
  const Icon = CAT_ICON[tip.cat] || Sparkles;
  const isFav = favs.includes(tip.text);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ text: tip.text });
      else { await navigator.clipboard.writeText(tip.text); toast('Copied', Share2); }
    } catch { /* cancelled */ }
  };
  return (
    <>
      <div className="chips mb">
        {[{ id: 'all', label: 'All' }, ...TIP_CATEGORIES].map(c => (
          <button key={c.id} className={`chip${cat === c.id ? ' on' : ''}`} onClick={() => { setCat(c.id); setI(0); }}>{c.label}</button>
        ))}
      </div>
      <div className="card glow tip-card">
        <div className="tip-ico"><Icon size={26} /></div>
        <AnimatePresence mode="wait">
          <motion.p key={tip.text} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>{tip.text}</motion.p>
        </AnimatePresence>
        <div className="tip-actions">
          <button className={`del${isFav ? ' fav' : ''}`} onClick={() => setFavs(isFav ? favs.filter(f => f !== tip.text) : [...favs, tip.text])} aria-label="Save tip">
            <Heart size={18} fill={isFav ? 'currentColor' : 'none'} />
          </button>
          <small>{TIP_CATEGORIES.find(c => c.id === tip.cat)?.label}</small>
          <button className="del" onClick={share} aria-label="Share tip"><Share2 size={17} /></button>
        </div>
      </div>
      <button className="btn ghost block mt-sm" onClick={() => setI(x => pick(pool, x % pool.length))}><RefreshCw size={18} />Show another tip</button>
      {favs.length > 0 && <>
        <div className="mini-head">Saved tips ({favs.length})</div>
        {favs.map(f => (
          <div className="entry" key={f}>
            <div className="entry-top"><small>Saved</small><button className="del fav" onClick={() => setFavs(favs.filter(x => x !== f))} aria-label="Remove"><Heart size={15} fill="currentColor" /></button></div>
            <p>{f}</p>
          </div>
        ))}
      </>}
    </>
  );
}

export function AgeCheck() {
  const [v, setV] = useState('');
  const [r, setR] = useState(null);
  const toast = useToast();
  const calc = () => {
    if (!v) return toast('Select a date of birth', Calendar);
    const dob = parseDate(v), now = new Date();
    if (dob > now) return toast('That date is in the future', Calendar);
    const t = startOfDay(now);
    let nb = new Date(now.getFullYear(), dob.getMonth(), dob.getDate());
    if (nb < t) nb = new Date(now.getFullYear() + 1, dob.getMonth(), dob.getDate());
    setR({ id: Date.now(), ...diffYMD(dob, now), total: Math.floor((t - dob) / DAY), left: Math.round((nb - t) / DAY), turning: nb.getFullYear() - dob.getFullYear() });
  };
  return (
    <>
      <Field label="Date of birth" id="custom-dob" type="date" value={v} onChange={e => setV(e.target.value)} />
      <button className="btn primary block" onClick={calc}>Calculate age</button>
      {r && (
        <Result id={r.id}>
          <div className="big-stat"><div className="v">{r.y}</div><div className="u">years, {r.m} months and {r.d} days</div></div>
          <InfoRow icon={Globe} label="TOTAL DAYS">{fmt(r.total)}</InfoRow>
          <InfoRow icon={Cake} label="NEXT BIRTHDAY" color="#f2c48d">{r.left === 0 ? 'Today! Happy birthday!' : `In ${r.left} days, turning ${r.turning}`}</InfoRow>
        </Result>
      )}
    </>
  );
}
