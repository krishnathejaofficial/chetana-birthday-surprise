import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, MapPin, Plane, Route } from 'lucide-react';
import { DESTINATIONS, ORIGIN } from '../data/science';
import { useNow } from '../hooks';
import { Reveal, Section, SectionHead } from './ui';

const R = 6371;
const rad = d => (d * Math.PI) / 180;
function distanceKm(a, b) {
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
/** Points along the great circle, for a realistic curved route. */
function greatCircle(a, b, n = 64) {
  const [p1, l1, p2, l2] = [rad(a.lat), rad(a.lon), rad(b.lat), rad(b.lon)];
  const d = distanceKm(a, b) / R;
  return Array.from({ length: n + 1 }, (_, i) => {
    const f = i / n;
    const A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2);
    const y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2);
    const z = A * Math.sin(p1) + B * Math.sin(p2);
    return { lat: (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI, lon: (Math.atan2(y, x) * 180) / Math.PI };
  });
}
/** UTC offset in minutes for a time zone, right now. */
function offsetMin(tz, date) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
    .formatToParts(date).map(p => [p.type, p.value]));
  const asUTC = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
  return Math.round((asUTC - date.getTime()) / 6e4);
}

const W = 360, H = 200;
/** Fits an equirectangular window around the route (longitudes unwrapped so Pacific crossings stay continuous). */
function fitRoute(raw) {
  const pts = [];
  raw.forEach((p, i) => {
    let lon = p.lon;
    if (i) { const prev = pts[i - 1].lon; while (lon - prev > 180) lon -= 360; while (lon - prev < -180) lon += 360; }
    pts.push({ lat: p.lat, lon });
  });
  let [x0, x1] = [Math.min(...pts.map(p => p.lon)), Math.max(...pts.map(p => p.lon))];
  let [y0, y1] = [Math.min(...pts.map(p => p.lat)), Math.max(...pts.map(p => p.lat))];
  const pad = Math.max(x1 - x0, (y1 - y0) * 1.8) * 0.14 + 6;
  x0 -= pad; x1 += pad; y0 -= pad / 1.8; y1 += pad / 1.8;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const spanX = Math.max(x1 - x0, (y1 - y0) * (W / H)), spanY = spanX * (H / W);
  [x0, x1, y0, y1] = [cx - spanX / 2, cx + spanX / 2, cy - spanY / 2, cy + spanY / 2];
  const proj = ({ lat, lon }) => [((lon - x0) / spanX) * W, ((y1 - lat) / spanY) * H];
  const grid = { lons: [], lats: [] };
  for (let l = Math.ceil(x0 / 30) * 30; l <= x1; l += 30) grid.lons.push(proj({ lat: 0, lon: l })[0]);
  for (let l = Math.ceil(y0 / 15) * 15; l <= y1; l += 15) grid.lats.push(proj({ lat: l, lon: 0 })[1]);
  return { pts: pts.map(proj), grid };
}

export default function Flight() {
  const [dest, setDest] = useState(DESTINATIONS[0]);
  const now = useNow(30_000);

  const info = useMemo(() => {
    const km = distanceKm(ORIGIN, dest);
    const hours = km / 840 + 0.6; // cruise speed plus taxi, climb and descent
    const diff = offsetMin(dest.tz, now) - offsetMin(ORIGIN.tz, now);
    const { pts, grid } = fitRoute(greatCircle(ORIGIN, dest));
    const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    return { km, hours, diff, d, grid, from: pts[0], to: pts[pts.length - 1] };
  }, [dest, now]);

  const localTime = now.toLocaleTimeString('en-US', { timeZone: dest.tz, hour: 'numeric', minute: '2-digit' });
  const h = Math.floor(info.hours), m = Math.round((info.hours - h) * 60);
  const diffTxt = `${info.diff < 0 ? '−' : '+'}${Math.floor(Math.abs(info.diff) / 60)}${Math.abs(info.diff) % 60 ? `:${Math.abs(info.diff) % 60}` : ''}h`;

  return (
    <Section id="flight">
      <SectionHead eyebrow="Flight path" title="Next stop, your *PhD*" sub="Hyderabad to wherever the admit letter comes from. The US is first on the list, but pick any." />

      <div className="dest-chips no-tap">
        {DESTINATIONS.map(x => (
          <button key={x.code} className={`chip${x.code === dest.code ? ' on' : ''}`} onClick={() => setDest(x)}>
            {x.city}{x.country === 'USA' && <small> US</small>}
          </button>
        ))}
      </div>

      <Reveal className="flight-map card">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Route from Hyderabad to ${dest.city}`}>
          <defs>
            <linearGradient id="routeGrad" x1="0" x2="1"><stop offset="0" stopColor="#f2c48d" /><stop offset="1" stopColor="#ff8fab" /></linearGradient>
            <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".7" fill="rgba(255,228,236,.16)" /></pattern>
          </defs>
          <rect width={W} height={H} fill="url(#dots)" />
          {info.grid.lons.map(x => <line key={`x${x}`} x1={x} x2={x} y1="0" y2={H} className="grat" />)}
          {info.grid.lats.map(y => <line key={`y${y}`} x1="0" x2={W} y1={y} y2={y} className="grat" />)}
          <path d={info.d} className="route-bg" />
          <motion.path key={dest.code} d={info.d} className="route" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease: 'easeInOut' }} />
          <g className="plane-g" key={`p-${dest.code}`}>
            <g>
              <path d="M0 -5 L1.6 -1 L6 1.4 L6 2.6 L1.4 1.4 L1 4.6 L2.4 5.8 L2.4 6.6 L0 6 L-2.4 6.6 L-2.4 5.8 L-1 4.6 L-1.4 1.4 L-6 2.6 L-6 1.4 L-1.6 -1 Z" fill="#fff4f7" transform="rotate(-90) scale(.9)" />
              <animateMotion dur="5s" repeatCount="indefinite" rotate="auto" path={info.d} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
            </g>
          </g>
          {[[info.from, ORIGIN.code], [info.to, dest.code]].map(([[x, y], code]) => (
            <g key={code}>
              <circle cx={x} cy={y} r="7" className="pin-ring" />
              <circle cx={x} cy={y} r="2.8" className="pin" />
              <text x={x} y={y - 10} textAnchor="middle" className="pin-label">{code}</text>
            </g>
          ))}
        </svg>
        <p className="flight-note"><MapPin size={14} />{dest.note}</p>
      </Reveal>

      <div className="flight-stats">
        <div><Route size={16} /><b>{Math.round(info.km).toLocaleString('en-IN')} km</b><small>as the plane flies</small></div>
        <div><Plane size={16} /><b>~{h}h {m}m</b><small>in the air</small></div>
        <div><Clock size={16} /><b>{localTime}</b><small>there now · {diffTxt}</small></div>
      </div>

      <Reveal className="bpass">
        <div className="bpass-main">
          <div className="bpass-top"><span>Boarding pass</span><span>Dream Airways</span></div>
          <div className="bpass-route">
            <div><b>{ORIGIN.code}</b><small>{ORIGIN.city}</small></div>
            <Plane size={22} className="bpass-plane" />
            <div><b>{dest.code}</b><small>{dest.city}</small></div>
          </div>
          <div className="bpass-grid">
            <div><small>Passenger</small><b>Dr. Chetana Aashrita</b></div>
            <div><small>Class</small><b>PhD</b></div>
            <div><small>Seat</small><b>23A</b></div>
            <div><small>Gate</small><b>Admit</b></div>
            <div><small>Boarding</small><b>Soon</b></div>
            <div><small>Flight</small><b>AA 2027</b></div>
          </div>
        </div>
        <div className="bpass-stub">
          <div className="barcode" />
          <small>Window seat, because the view is the point.</small>
        </div>
      </Reveal>
    </Section>
  );
}
