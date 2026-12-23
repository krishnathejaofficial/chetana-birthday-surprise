/** Calendar export (.ics). On iPhone Safari, opening the file shows "Add to Calendar". */
const esc = s => String(s || '').replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
const ymd = d => d.replace(/-/g, '');
const nextDay = d => { const [y, m, dd] = d.split('-').map(Number); const n = new Date(Date.UTC(y, m - 1, dd + 1)); return n.toISOString().slice(0, 10).replace(/-/g, ''); };

export function buildIcs(items) {
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ev = items.filter(i => i.date).map(i => [
    'BEGIN:VEVENT',
    `UID:${i.id}@aashu`,
    `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${ymd(i.date)}`,
    `DTEND;VALUE=DATE:${nextDay(i.date)}`,
    `SUMMARY:${esc(`${i.kind ? i.kind + ': ' : ''}${i.name}`)}`,
    `DESCRIPTION:${esc(i.notes || 'Added from your PhD toolkit')}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:1 week to go', 'TRIGGER:-P7D', 'END:VALARM',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Due tomorrow', 'TRIGGER:-P1D', 'END:VALARM',
    'END:VEVENT'
  ].join('\r\n'));
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aashu//PhD toolkit//EN', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n');
}

export function openIcs(items, name = 'deadlines') {
  const ics = buildIcs(items);
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) { location.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics); return; }
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url; a.download = `${name}.ics`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
