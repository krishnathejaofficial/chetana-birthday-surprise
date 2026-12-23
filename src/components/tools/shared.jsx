import { motion } from 'framer-motion';
import { Info as InfoIcon } from 'lucide-react';
import { IconBox } from '../ui';

export function Field({ label, id, hint, ...props }) {
  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <input id={id} className="input" {...props} />
      {hint && <small className="field-hint">{hint}</small>}
    </div>
  );
}

/** Text input with a unit picker glued to its right side. */
export function UnitField({ label, id, value, onChange, unit, units, onUnit, placeholder }) {
  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <div className="unit-input">
        <input id={id} className="input" type="number" inputMode="decimal" value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
        <select value={unit} onChange={e => onUnit(e.target.value)} aria-label={`${label} unit`}>
          {units.map(u => <option key={u} value={u}>{u}</option>)}
        </select>
      </div>
    </div>
  );
}

export function InfoRow({ icon, label, color, children }) {
  return (
    <div className="info">
      <IconBox icon={icon} color={color} size={18} className="sm" />
      <div><b>{label}</b><div>{children}</div></div>
    </div>
  );
}

export function Result({ id, children }) {
  return (
    <motion.div key={id} className="result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
      {children}
    </motion.div>
  );
}

export function Pill({ color, icon: Icon, children }) {
  return <span className="pill" style={{ background: color + '22', color }}>{Icon && <Icon size={14} />}{children}</span>;
}

export function Note({ icon: Icon = InfoIcon, children }) {
  return <p className="note"><Icon size={13} />{children}</p>;
}

export function Chips({ items }) {
  return <div className="chips">{items.map(c => <span className="chip" key={c}>{c}</span>)}</div>;
}

/** Selectable chips; `options` = [{id,label,color?}] */
export function ChipSelect({ options, value, onChange, multi }) {
  const on = id => (multi ? value.includes(id) : value === id);
  const toggle = id => {
    if (multi) onChange(on(id) ? value.filter(v => v !== id) : [...value, id]);
    else onChange(id);
  };
  return (
    <div className="chips">
      {options.map(o => (
        <button key={o.id} type="button" className={`chip${on(o.id) ? ' on' : ''}`} style={o.color && on(o.id) ? { background: o.color, color: '#2a0914' } : undefined} onClick={() => toggle(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Empty({ icon: Icon, children }) {
  return <div className="empty"><Icon size={30} />{children}</div>;
}

/** Scrollable tab strip used inside sheets. */
export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs-strip">
      {tabs.map(t => (
        <button key={t.id} className={value === t.id ? 'on' : ''} onClick={() => onChange(t.id)}>
          {t.icon && <t.icon size={15} />}{t.label}
          <span className="tabs-ind" />
        </button>
      ))}
    </div>
  );
}

/** Circular progress ring. */
export function Ring({ value, size = 120, stroke = 10, color = 'url(#ringGrad)', children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value || 0));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff4d7d" /><stop offset="55%" stopColor="#ff8fab" /><stop offset="100%" stopColor="#f2c48d" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,236,242,.09)" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} initial={false} animate={{ strokeDashoffset: c * (1 - v) }} transition={{ duration: 0.6, ease: 'easeOut' }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-c">{children}</div>
    </div>
  );
}

/** Small vertical bar chart: data = [{label, value, hl}] */
export function Bars({ data, unit = '', height = 90 }) {
  const max = Math.max(1, ...data.map(d => d.value));
  return (
    <div className="bars" style={{ height: height + 34 }}>
      {data.map((d, i) => (
        <div className={`bar${d.hl ? ' hl' : ''}`} key={i}>
          <small>{d.value ? Math.round(d.value) + unit : ''}</small>
          <div className="bar-track" style={{ height }}>
            <motion.i initial={{ height: 0 }} animate={{ height: `${(d.value / max) * 100}%` }} transition={{ duration: 0.6, delay: i * 0.04 }} />
          </div>
          <span>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function StatGrid({ items }) {
  return (
    <div className="stat-grid">
      {items.map(s => (
        <div key={s.label} className="mini-stat">
          <b style={s.color ? { color: s.color } : undefined}>{s.value}</b>
          <span>{s.label}</span>
        </div>
      ))}
    </div>
  );
}

export function ProgressBar({ value, color }) {
  return (
    <div className="pbar"><motion.i initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }} style={color ? { background: color } : undefined} /></div>
  );
}
