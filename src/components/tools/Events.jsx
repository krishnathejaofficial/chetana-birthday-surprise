import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Cake, Calendar, CalendarPlus, Check, Coffee, FlaskConical, Hourglass, Plus, Sparkles, Trash2 } from 'lucide-react';
import { EVENT_CATEGORIES } from '../../data/corner';
import { useLocalStorage } from '../../hooks';
import { DAY, fmtDate, parseDate, startOfDay, uid } from '../../lib/utils';
import { useToast } from '../Toast';
import { ChipSelect, Empty, Field } from './shared';

const ICONS = { exam: BookOpen, lab: FlaskConical, deadline: Hourglass, date: Coffee, birthday: Cake, other: Sparkles };

/** Old entries only had a free-text type; guess a category from the name. */
function guessCat(e) {
  if (e.cat) return e.cat;
  const n = (e.name || '').toLowerCase();
  if (n.includes('birthday')) return 'birthday';
  if (n.includes('exam') || n.includes('test')) return 'exam';
  if (n.includes('lab')) return 'lab';
  if (n.includes('deadline') || n.includes('apply') || n.includes('submit')) return 'deadline';
  if (n.includes('date')) return 'date';
  return 'other';
}

export function nextEvent() {
  try {
    const list = JSON.parse(localStorage.getItem('events')) || [];
    const today = startOfDay(new Date());
    return list.map(e => ({ ...e, d: parseDate(e.date) })).filter(e => e.d >= today).sort((a, b) => a.d - b.d)[0] || null;
  } catch { return null; }
}

function downloadIcs(e) {
  const d = e.date.replace(/-/g, '');
  let start, end;
  if (e.time) {
    const t = e.time.replace(':', '') + '00';
    const endH = String(Math.min(23, parseInt(e.time) + 1)).padStart(2, '0');
    start = `DTSTART:${d}T${t}`; end = `DTEND:${d}T${endH}${e.time.slice(3)}00`;
  } else {
    const n = parseDate(e.date); n.setDate(n.getDate() + 1);
    const nd = `${n.getFullYear()}${String(n.getMonth() + 1).padStart(2, '0')}${String(n.getDate()).padStart(2, '0')}`;
    start = `DTSTART;VALUE=DATE:${d}`; end = `DTEND;VALUE=DATE:${nd}`;
  }
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aashu Corner//EN', 'BEGIN:VEVENT', `UID:${e.id || uid()}@aashu`, start, end,
    `SUMMARY:${e.name.replace(/[,;]/g, ' ')}`, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `${e.name.replace(/[^\w-]+/g, '_').slice(0, 40) || 'event'}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export default function Events() {
  const [events, setEvents] = useLocalStorage('events', []);
  const [name, setName] = useState(''); const [date, setDate] = useState(''); const [time, setTime] = useState('');
  const [cat, setCat] = useState('exam');
  const [view, setView] = useState('upcoming');
  const toast = useToast();
  const list = Array.isArray(events) ? events : [];

  const add = () => {
    if (!name.trim() || !date) return toast('Please add a name and a date', Calendar);
    setEvents([...list, { id: uid(), name: name.trim(), date, time, cat }]);
    setName(''); setDate(''); setTime('');
    toast('Event added', Check);
  };
  const remove = id => setEvents(list.filter((e, i) => (e.id ?? `i${i}`) !== id));

  const today = startOfDay(new Date());
  const all = list.map((e, i) => ({ ...e, key: e.id ?? `i${i}`, c: guessCat(e), d: parseDate(e.date) }));
  const upcoming = all.filter(e => e.d >= today).sort((a, b) => a.d - b.d);
  const past = all.filter(e => e.d < today).sort((a, b) => b.d - a.d);
  const shown = view === 'upcoming' ? upcoming : past;
  const next = upcoming[0];

  return (
    <>
      {next && (
        <div className="next-event" style={{ '--c': EVENT_CATEGORIES.find(c => c.id === next.c)?.color }}>
          <small>Next up</small>
          <b>{next.name}</b>
          <div className="ne-count">
            <span>{Math.round((next.d - today) / DAY)}</span>
            <em>{Math.round((next.d - today) / DAY) === 1 ? 'day' : 'days'}</em>
          </div>
        </div>
      )}
      <Field label="What’s happening?" id="event-name" placeholder="e.g. Genetics mid-sem exam" value={name} onChange={e => setName(e.target.value)} />
      <div className="row">
        <Field label="Date" id="event-date" type="date" value={date} onChange={e => setDate(e.target.value)} />
        <Field label="Time (optional)" id="event-time" type="time" value={time} onChange={e => setTime(e.target.value)} />
      </div>
      <ChipSelect options={EVENT_CATEGORIES} value={cat} onChange={setCat} />
      <button className="btn primary block mt-sm" onClick={add}><Plus size={18} />Add event</button>

      <div className="seg mt">
        <button className={view === 'upcoming' ? 'on' : ''} onClick={() => setView('upcoming')}>Upcoming ({upcoming.length})</button>
        <button className={view === 'past' ? 'on' : ''} onClick={() => setView('past')}>Memories ({past.length})</button>
      </div>
      {!shown.length && <Empty icon={Calendar}>{view === 'upcoming' ? 'Nothing planned yet. Add your first moment.' : 'No past events yet.'}</Empty>}
      <AnimatePresence initial={false}>
        {shown.map(e => {
          const diff = Math.round((e.d - today) / DAY);
          const c = EVENT_CATEGORIES.find(x => x.id === e.c) || EVENT_CATEGORIES[5];
          const Icon = ICONS[e.c] || Sparkles;
          const [badge, cls] = diff > 1 ? [`${diff} days`, diff <= 7 ? 'soon' : ''] : diff === 1 ? ['Tomorrow', 'soon'] : diff === 0 ? ['Today', 'today'] : [`${-diff}d ago`, 'past'];
          return (
            <motion.div key={e.key} className="list-item" layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -60 }}>
              <div className="icon-box" style={{ color: c.color, background: c.color + '1f' }}><Icon size={20} /></div>
              <div className="grow"><b>{e.name}</b><small>{c.label} · {fmtDate(e.d)}{e.time ? ` · ${e.time}` : ''}</small></div>
              <span className={`badge ${cls}`}>{badge}</span>
              <div className="stack-btns">
                {diff >= 0 && <button className="del" onClick={() => downloadIcs(e)} aria-label="Add to calendar"><CalendarPlus size={16} /></button>}
                <button className="del" onClick={() => remove(e.key)} aria-label="Delete"><Trash2 size={15} /></button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </>
  );
}
