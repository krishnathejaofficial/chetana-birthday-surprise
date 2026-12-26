import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail } from 'lucide-react';
import { api, hasBackend } from '../lib/api';
import { dkey } from '../lib/utils';

/**
 * A note from the Notes tab of the Google Sheet for today's date
 * (YYYY-MM-DD for one day, MM-DD for every year). Lets Krishna leave
 * wishes for future birthdays without touching the code.
 */
export default function DayNote() {
  const [notes, setNotes] = useState([]);
  useEffect(() => {
    if (!hasBackend()) return;
    const ymd = dkey();
    const key = 'daynote.' + ymd;
    const cached = sessionStorage.getItem(key);
    if (cached) { setNotes(JSON.parse(cached)); return; }
    api('notes', { ymd }).then(r => {
      if (r.ok) { setNotes(r.notes); sessionStorage.setItem(key, JSON.stringify(r.notes)); }
    }).catch(() => {});
  }, []);
  if (!notes.length) return null;
  return notes.map((n, i) => (
    <motion.div key={i} className="day-note" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.1 }}>
      <Mail size={16} />
      <div>{n.title && <b>{n.title}</b>}<p>{n.text}</p></div>
    </motion.div>
  ));
}
