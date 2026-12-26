import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flower2, Gem, Globe, Moon, Orbit, RotateCcw, Sparkles, Star, Sun } from 'lucide-react';
import { PERSON } from '../data/content';
import { DAY, burst, fmt, nextOccurrence, vibrate } from '../lib/utils';
import { useNow } from '../hooks';
import { Reveal } from './ui';

const EARTH_KMS = 29.78; // Earth's average orbital speed, km per second

/* The moon on the night she was born: first quarter was on 30 Dec 2003 and
   full moon on 7 Jan 2004, so 1 Jan 2004 had a waxing gibbous moon, about 63% lit. */
const BORN_MOON = { name: 'Waxing gibbous', phase: 0.296, lit: 63 };

/** SVG path of the lit part of the moon in a 100×100 box. */
function moonPath(p) {
  const rx = Math.abs(Math.cos(2 * Math.PI * p)) * 50;
  const waxing = p < 0.5;
  const gibbous = p > 0.25 && p < 0.75;
  const outer = waxing ? 'M50 0 A50 50 0 0 1 50 100' : 'M50 0 A50 50 0 0 0 50 100';
  const sweep = waxing ? (gibbous ? 1 : 0) : (gibbous ? 0 : 1);
  return `${outer} A${rx.toFixed(2)} 50 0 0 ${sweep} 50 0Z`;
}

const SIGNS = [
  { icon: Star, name: 'Capricorn', kind: 'Zodiac sign', back: 'Ambitious, disciplined and wise. Ruled by Saturn, element Earth.' },
  { icon: Gem, name: 'Garnet', kind: 'Birthstone', back: 'The stone of trust and constancy. Deep red, like determination.' },
  { icon: Moon, name: 'Goat', kind: 'Chinese zodiac', back: 'Water Goat of 2003: calm, creative, resilient. Born just before Lunar New Year 2004.' }
];

/* Capricornus, simplified. x / y are percentages; edges join star indexes. */
const STARS = [
  [16, 22, 'Algedi'], [22, 33, 'Dabih'], [32, 63, ''], [40, 78, ''], [60, 71, ''],
  [76, 57, ''], [88, 37, 'Deneb Algedi'], [79, 41, 'Nashira'], [63, 45, ''], [46, 39, '']
];
const EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 1]];
const DUST = Array.from({ length: 46 }, (_, i) => [((i * 37) % 100), ((i * 61 + 13) % 100), (i % 3) + 1]);

const PLANETS = [
  ['Mercury', 0.2408, 'p-me'], ['Venus', 0.6152, 'p-ve'], ['Mars', 1.8808, 'p-ma'],
  ['Jupiter', 11.862, 'p-ju'], ['Saturn', 29.457, 'p-sa'], ['Neptune', 164.8, 'p-ne']
];

function FlipCard({ s }) {
  const [flip, setFlip] = useState(false);
  return (
    <button className={`cos-flip${flip ? ' on' : ''}`} onClick={() => { setFlip(f => !f); vibrate(8); }} aria-label={`${s.name}. Tap to flip`}>
      <span className="cf-in">
        <span className="cf-face"><s.icon size={22} /><b>{s.name}</b><small>{s.kind}</small></span>
        <span className="cf-face cf-back">{s.back}</span>
      </span>
    </button>
  );
}

function Constellation() {
  const [lit, setLit] = useState([]);
  const done = lit.length === STARS.length;
  const tap = i => {
    if (lit.includes(i)) return;
    const next = [...lit, i];
    setLit(next); vibrate(10);
    if (next.length === STARS.length) { burst({ particleCount: 140, spread: 100 }); vibrate([20, 40, 20]); }
  };
  return (
    <div className={`constel${done ? ' done' : ''}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {DUST.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * 0.18} className="dust" style={{ animationDelay: `${(i % 7) * 0.4}s` }} />)}
        {EDGES.map(([a, b]) => {
          const on = lit.includes(a) && lit.includes(b);
          return <line key={`${a}-${b}`} x1={STARS[a][0]} y1={STARS[a][1]} x2={STARS[b][0]} y2={STARS[b][1]} className={on ? 'on' : ''} />;
        })}
      </svg>
      {STARS.map(([x, y, name], i) => (
        <button key={i} className={`cs${lit.includes(i) ? ' on' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => tap(i)} aria-label={name || `Star ${i + 1}`}>
          <i />
          {name && lit.includes(i) && <span>{name}</span>}
        </button>
      ))}
      <div className="constel-hud">
        {done
          ? <button className="cs-again" onClick={() => setLit([])}><RotateCcw size={12} />Again</button>
          : <span>{lit.length}/{STARS.length} stars</span>}
      </div>
      <AnimatePresence>
        {done && (
          <motion.div className="constel-msg" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <b>Capricornus, complete</b>
            <span>Written in the stars on 1 January 2004: someone ambitious, sharp and unstoppable.</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SunOrbit({ now, birth }) {
  const last = new Date(nextOccurrence(birth, now).getFullYear() - 1, birth.getMonth(), birth.getDate());
  const next = nextOccurrence(birth, now);
  const frac = Math.min(1, (now - last) / (next - last));
  const laps = next.getFullYear() - 1 - birth.getFullYear();
  const ang = -Math.PI / 2 + frac * Math.PI * 2;
  const RX = 120, RY = 54, cx = 150, cy = 80;
  const ex = cx + Math.cos(ang) * RX, ey = cy + Math.sin(ang) * RY;
  const km = ((now - birth) / 1000) * EARTH_KMS;
  return (
    <div className="sun-orbit">
      <svg viewBox="0 0 300 160" aria-hidden="true">
        <defs>
          <radialGradient id="sunG"><stop offset="0" stopColor="#fff3c4" /><stop offset=".5" stopColor="#ffc56b" /><stop offset="1" stopColor="#ff8a3d" stopOpacity="0" /></radialGradient>
        </defs>
        <ellipse cx={cx} cy={cy} rx={RX} ry={RY} className="orb-path" />
        <motion.path
          d={`M ${cx} ${cy - RY} A ${RX} ${RY} 0 ${frac > 0.5 ? 1 : 0} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`}
          className="orb-done" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2, ease: 'easeOut' }}
        />
        <circle cx={cx} cy={cy} r="30" fill="url(#sunG)" />
        <circle cx={cx} cy={cy} r="11" fill="#ffd27f" />
        <g transform={`translate(${cx} ${cy - RY})`}><circle r="4" className="orb-bday" /><text y="-9" textAnchor="middle">Birthday</text></g>
        <circle cx={ex} cy={ey} r="7" className="orb-earth" />
        <circle cx={ex} cy={ey} r="12" className="orb-earth-glow" />
      </svg>
      <div className="orb-stats">
        <div><b>{laps}</b><span>trips around the Sun</span></div>
        <div><b>{Math.round(frac * 100)}%</b><span>of trip {laps + 1} done</span></div>
      </div>
      <p className="orb-km"><Orbit size={14} /><span>You have travelled <b>{fmt(km)} km</b> around the Sun, at {EARTH_KMS} km every second.</span></p>
    </div>
  );
}

function Planets({ now, birth }) {
  const [sel, setSel] = useState(null);
  const ageDays = (now - birth) / DAY;
  const info = sel === null ? null : (() => {
    const [name, ratio] = PLANETS[sel];
    const period = ratio * 365.25;
    const years = ageDays / period;
    const nextB = new Date(birth.getTime() + Math.ceil(years) * period * DAY);
    const inDays = Math.ceil((nextB - now) / DAY);
    return { name, years, nextB, inDays, n: Math.ceil(years) };
  })();
  return (
    <>
      <div className="planets">
        {PLANETS.map(([name, ratio, cls], i) => (
          <button className={`planet${sel === i ? ' on' : ''}`} key={name} onClick={() => setSel(sel === i ? null : i)}>
            <i className={cls} />
            <div><b>{(ageDays / (ratio * 365.25)).toFixed(ratio > 20 ? 3 : ratio > 5 ? 2 : 1)}</b><span>{name} years</span></div>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {info ? (
          <motion.div key={info.name} className="planet-info" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Globe size={16} />
            <p>
              Your next <b>{info.name}</b> birthday is on <b>{info.nextB.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</b>
              {info.inDays < 365 * 3 ? <>, in {fmt(info.inDays)} days</> : null}. You will turn {info.n} in {info.name} years.
            </p>
          </motion.div>
        ) : (
          <motion.p key="hint" className="planet-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Tap a planet to see your next birthday there.</motion.p>
        )}
      </AnimatePresence>
    </>
  );
}

export default function Cosmic() {
  const now = useNow(1000);
  const birth = PERSON.birthDate;
  const born = useMemo(() => ({ ...BORN_MOON, p: BORN_MOON.phase, weekday: birth.toLocaleDateString('en-GB', { weekday: 'long' }) }), [birth]);

  return (
    <>
      <Reveal as="h3" className="sub-title"><Sparkles size={20} />The cosmic you</Reveal>
      <Reveal className="cosmic">
        {SIGNS.map(s => <FlipCard key={s.name} s={s} />)}
      </Reveal>
      <p className="cos-tip">Tap a card to flip it</p>

      <Reveal className="born-night">
        <svg viewBox="0 0 100 100" className="bn-moon" aria-hidden="true">
          <circle cx="50" cy="50" r="50" className="bn-dark" />
          <path d={moonPath(born.p)} className="bn-lit" />
        </svg>
        <div>
          <small>The sky the night you arrived</small>
          <b>{born.name}</b>
          <span>About {born.lit}% of the moon was lit on {born.weekday}, 1 January 2004.</span>
        </div>
      </Reveal>
      <Reveal className="born-facts">
        <span><Sun size={14} />{born.weekday}’s child</span>
        <span><Flower2 size={14} />Carnation & snowdrop</span>
        <span><Star size={14} />Ruled by Saturn</span>
        <span><Globe size={14} />Earth sign</span>
      </Reveal>

      <Reveal as="h3" className="sub-title"><Star size={20} />Draw your constellation</Reveal>
      <p className="cos-sub">Tap every star to light up Capricornus, your stars.</p>
      <Reveal><Constellation /></Reveal>

      <Reveal as="h3" className="sub-title"><Sun size={20} />Your trip around the Sun</Reveal>
      <Reveal><SunOrbit now={now} birth={birth} /></Reveal>

      <Reveal as="h3" className="sub-title"><Globe size={20} />Your age on other planets</Reveal>
      <Reveal><Planets now={now} birth={birth} /></Reveal>
    </>
  );
}
