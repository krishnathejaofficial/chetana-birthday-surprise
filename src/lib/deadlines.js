import { parseDate, startOfDay } from './utils';

export function nextDeadline() {
  try {
    const list = JSON.parse(localStorage.getItem('phdDeadlines')) || [];
    const today = startOfDay(new Date());
    return list.filter(d => d.date && parseDate(d.date) >= today).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
  } catch { return null; }
}
