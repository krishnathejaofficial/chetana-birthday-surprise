import { Suspense, lazy, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity, BookHeart, DatabaseBackup, Telescope, BookMarked, Calendar, CalendarClock, ChevronRight, DollarSign, FileUser, FlaskConical, Flower2, Globe2, GraduationCap,
  Hourglass, Leaf, Lightbulb, ListChecks, MessagesSquare, Microscope, PenLine, Stamp, Timer, Wallet, Wind
} from 'lucide-react';
import Sheet from './Sheet';
import Health, { waterToday } from './tools/Health';
import Events, { nextEvent } from './tools/Events';
import Focus, { readTimer } from './tools/Focus';
import USDream, { roadmapProgress } from './tools/USDream';
import Habits, { habitsToday } from './tools/Habits';
import { AgeCheck, Tips, tipOfDay } from './tools/Small';
import { nextDeadline } from '../lib/deadlines';
import { PERSON } from '../data/content';
import { useNow } from '../hooks';
import { DAY, dkey, pad, parseDate, startOfDay } from '../lib/utils';
import { IconBox, Section, SectionHead } from './ui';

const Cycle = lazy(() => import('./tools/Cycle'));
const Budget = lazy(() => import('./tools/Budget'));
const Diary = lazy(() => import('./tools/Diary'));
const Lab = lazy(() => import('./tools/Lab'));
const Research = lazy(() => import('./tools/Research'));
const Money = lazy(() => import('./tools/Money'));
const Breathe = lazy(() => import('./tools/Breathe'));
const PhDHub = lazy(() => import('./tools/PhDHub'));
const Apply = lazy(() => import('./tools/Apply'));
const Discover = lazy(() => import('./tools/Discover'));
const Backup = lazy(() => import('./tools/Backup'));
const Writing = lazy(() => import('./tools/Writing'));
const CV = lazy(() => import('./tools/CV'));
const Abroad = lazy(() => import('./tools/Abroad'));
const Interview = lazy(() => import('./tools/Interview'));
const Cite = lazy(() => import('./tools/Cite'));

export const GROUPS = [
  { id: 'study', label: 'Study & research' },
  { id: 'us', label: 'PhD abroad' },
  { id: 'apply', label: 'Applications' },
  { id: 'care', label: 'Health & self-care' },
  { id: 'life', label: 'Everyday' }
];

export const TOOLS = {
  focus: { group: 'study', title: 'Focus timer', sub: 'Deep work, one session at a time', card: 'Pomodoro and study stats', icon: Timer, color: '#ff8fab', C: Focus },
  lab: { group: 'study', title: 'Lab toolkit', sub: 'Quick bench calculations', card: 'Molarity, dilution, DNA, primers', icon: FlaskConical, color: '#9de8c9', C: Lab },
  cite: { group: 'study', title: 'Citation maker', sub: 'DOI in, reference out', card: 'APA, Vancouver, Nature', icon: BookMarked, color: '#d3b4ff', C: Cite },
  research: { group: 'study', title: 'Research hub', sub: 'Papers, tools and ideas', card: 'Reading list and search', icon: Microscope, color: '#9fd6ff', C: Research },
  phdhub: { group: 'us', title: 'PhD Hub', sub: 'Universities, scholarships and how to apply', card: '38 programs · 14 funding options · eligibility check', icon: Globe2, color: '#9fd6ff', C: PhDHub, wide: true },
  usdream: { group: 'us', title: 'PhD abroad planner', sub: 'Your road to a funded PhD', card: 'Roadmap, programs, scores', icon: GraduationCap, color: '#f2c48d', C: USDream, wide: true },
  abroad: { group: 'us', title: 'Visa & costs', sub: 'Checklists and stipend vs living costs', card: 'Visa steps, city budgets', icon: Stamp, color: '#ffbf9d', C: Abroad },
  apply: { group: 'apply', title: 'Deadlines & professors', sub: 'Never miss a date or a reply', card: 'Countdowns, docs, outreach emails', icon: CalendarClock, color: '#ff8fab', C: Apply },
  writing: { group: 'apply', title: 'SOP & letters', sub: 'Write it once, write it well', card: 'SOP, proposal, recommenders', icon: PenLine, color: '#f2c48d', C: Writing },
  cv: { group: 'apply', title: 'Academic CV', sub: 'Build it, export as PDF', card: 'PhD-ready CV builder', icon: FileUser, color: '#9de8c9', C: CV },
  discover: { group: 'apply', title: 'Find professors & papers', sub: 'Who is leading research on your topic', card: 'Labs by topic and country, paper search', icon: Telescope, color: '#9fd6ff', C: Discover, wide: true },
  interview: { group: 'apply', title: 'Interview prep', sub: 'Practice out loud', card: 'Question bank and timer', icon: MessagesSquare, color: '#d3b4ff', C: Interview },
  money: { group: 'us', title: 'Money & time', sub: 'USD, time zones, living costs', card: 'USD ↔ INR and US clocks', icon: DollarSign, color: '#7fdcae', C: Money },
  budget: { group: 'us', title: 'Budget & savings', sub: 'Smart money, calm mind', card: 'Expenses and US fund', icon: Wallet, color: '#ffbf9d', C: Budget },
  health: { group: 'care', title: 'Health hub', sub: 'Gentle care, not criticism', card: 'Water, BMI and sleep', icon: Activity, color: '#ff8fab', C: Health },
  cycle: { group: 'care', title: 'Cycle care', sub: 'Predictions are estimates', card: 'Tracker and self-care', icon: Flower2, color: '#d3b4ff', C: Cycle },
  habits: { group: 'care', title: 'Habits', sub: 'Tiny steps, every day', card: 'Daily goals and streaks', icon: ListChecks, color: '#9de8c9', C: Habits },
  breathe: { group: 'care', title: 'Breathe', sub: 'A calm minute for you', card: 'Guided breathing', icon: Wind, color: '#9fd6ff', C: Breathe },
  events: { group: 'life', title: 'Event planner', sub: 'Moments worth waiting for', card: 'Exams, deadlines, dates', icon: Calendar, color: '#9fd6ff', C: Events },
  diary: { group: 'life', title: 'Private diary', sub: 'Saved only on this phone', card: 'Moods and prompts', icon: BookHeart, color: '#ffbf9d', C: Diary },
  tips: { group: 'life', title: 'Daily tips', sub: 'Small habits, big results', card: 'Study, research, abroad prep', icon: Lightbulb, color: '#f2c48d', C: Tips },
  backup: { group: 'life', title: 'Backup & restore', sub: 'Keep your work safe', card: 'Save everything to Files', icon: DatabaseBackup, color: '#7fdcae', C: Backup },
  age: { group: 'life', title: 'Age checker', sub: 'For anyone you like', card: 'Exact age of anyone', icon: Hourglass, color: '#ff8fab', C: AgeCheck }
};

/** Tools of a group; if the narrow ones don't pair up, the last one spans the full row. */
function groupTools(group) {
  const list = Object.entries(TOOLS).filter(([, t]) => t.group === group).map(([k, t]) => [k, t, !!t.wide]);
  const narrow = list.filter(x => !x[2]);
  if (narrow.length % 2) narrow[narrow.length - 1][2] = true;
  return list;
}

export function ToolSheet({ tool, onClose }) {
  // keep showing the last tool while the sheet animates out
  const last = useRef(tool);
  if (tool) last.current = tool;
  const t = TOOLS[last.current] || TOOLS.health;
  return (
    <Sheet open={!!tool} onClose={onClose} icon={t.icon} color={t.color} title={t.title} subtitle={t.sub}>
      <Suspense fallback={<div className="tool-loading"><span className="spin-dot" />Opening…</div>}>
        <t.C key={last.current} />
      </Suspense>
    </Sheet>
  );
}

function greeting(h) {
  if (h < 5) return 'Still up, night owl?';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Good night';
}

function Dashboard({ onOpenTool }) {
  const now = useNow(1000);
  const timer = readTimer();
  const running = timer?.running && timer.endAt > now.getTime();
  const left = running ? Math.round((timer.endAt - now.getTime()) / 1000) : 0;
  let focusMin = 0, focusTotal = 25;
  try { focusTotal = (JSON.parse(localStorage.getItem('focusDurations')) || {})[timer?.mode] || { focus: 25, short: 5, long: 15 }[timer?.mode] || 25; } catch { /* empty */ }
  try { focusMin = (JSON.parse(localStorage.getItem('focusLog')) || {})[dkey()] || 0; } catch { /* empty */ }
  const habits = habitsToday();
  const water = waterToday();
  const ev = nextEvent();
  const dl = nextDeadline();
  const dlDays = dl ? Math.round((parseDate(dl.date) - startOfDay(now)) / DAY) : null;
  const evDays = ev ? Math.round((parseDate(ev.date) - startOfDay(now)) / DAY) : null;
  const road = roadmapProgress();
  const tip = tipOfDay();
  const ny = now.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });

  const tiles = [
    { key: 'focus', label: running ? 'Focusing now' : 'Focus today', value: running ? `${pad(Math.floor(left / 60))}:${pad(left % 60)}` : `${focusMin}m`, pct: running ? 1 - left / (focusTotal * 60) : Math.min(1, focusMin / 120), color: '#ff8fab', live: running },
    { key: 'habits', label: 'Habits', value: `${habits.done}/${habits.total}`, pct: habits.total ? habits.done / habits.total : 0, color: '#9de8c9' },
    { key: 'health', label: 'Water', value: `${water.count}/${water.goal}`, pct: water.count / water.goal, color: '#7cc7ff' },
    { key: 'usdream', label: 'PhD roadmap', value: `${Math.round(road * 100)}%`, pct: road, color: '#f2c48d' }
  ];

  return (
    <motion.div className="dash" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
      <div className="dash-top">
        <div>
          <small>{now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</small>
          <h3>{greeting(now.getHours())}, <span className="script">{PERSON.nickname}</span></h3>
        </div>
        <div className="dash-clock">
          <span><i className="flag in" />{now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
          <span><i className="flag us" />{ny}</span>
        </div>
      </div>
      <div className="dash-tiles">
        {tiles.map(t => (
          <button key={t.key} className={`dash-tile${t.live ? ' live' : ''}`} onClick={() => onOpenTool(t.key)}>
            <div className="dash-bar"><motion.i initial={{ width: 0 }} animate={{ width: `${Math.min(1, Math.max(0, t.pct)) * 100}%` }} style={{ background: t.color }} /></div>
            <b>{t.value}</b>
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      {ev && (
        <button className="dash-event" onClick={() => onOpenTool('events')}>
          <Calendar size={16} />
          <span className="grow"><small>Next up</small>{ev.name}</span>
          <b>{evDays === 0 ? 'Today' : evDays === 1 ? 'Tomorrow' : `${evDays} days`}</b>
        </button>
      )}
      {dl && (
        <button className="dash-event" onClick={() => onOpenTool('apply')}>
          <CalendarClock size={16} />
          <span className="grow"><small>Next deadline</small>{dl.name}</span>
          <b>{dlDays === 0 ? 'Today' : dlDays === 1 ? 'Tomorrow' : `${dlDays} days`}</b>
        </button>
      )}
      <button className="dash-tip" onClick={() => onOpenTool('tips')}>
        <Leaf size={16} />
        <span><small>Tip of the day</small>{tip.text}</span>
      </button>
    </motion.div>
  );
}

export default function Corner({ onOpenTool }) {
  const [group, setGroup] = useState('all');
  const groups = group === 'all' ? GROUPS : GROUPS.filter(g => g.id === group);
  return (
    <Section id="corner">
      <SectionHead eyebrow="Just for you" title="Your little *corner*" sub="Everything you need for your research, your PhD applications and life abroad, all in one place. Everything you add stays only on your phone." />
      <Dashboard onOpenTool={onOpenTool} />

      <div className="group-chips">
        {[{ id: 'all', label: 'All tools' }, ...GROUPS].map(g => (
          <button key={g.id} className={`chip${group === g.id ? ' on' : ''}`} onClick={() => setGroup(g.id)}>{g.label}</button>
        ))}
      </div>

      <AnimatePresence mode="popLayout">
        {groups.map(g => (
          <motion.div key={g.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <h4 className="group-title">{g.label}</h4>
            <div className="tools">
              {groupTools(g.id).map(([key, t, wide], i) => (
                <motion.button
                  key={key}
                  className={`tool${wide ? ' wide' : ''}`}
                  onClick={() => onOpenTool(key)}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (i % 2) * 0.06 }}
                  whileTap={{ scale: 0.96 }}
                  style={{ '--c': t.color }}
                >
                  <IconBox icon={t.icon} color={t.color} size={22} className="lg" />
                  <div><b>{t.title}</b><span>{t.card}</span></div>
                  <ChevronRight size={16} className="go" />
                </motion.button>
              ))}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </Section>
  );
}
