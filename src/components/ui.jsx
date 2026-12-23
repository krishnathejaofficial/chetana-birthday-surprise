import { motion } from 'framer-motion';

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.2, 0.7, 0.2, 1] } }
};

export function Reveal({ as = 'div', delay = 0, className, children, ...rest }) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      variants={fadeUp}
      transition={{ delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/** Heading with eyebrow; `title` may contain an *emphasised* word. */
export function SectionHead({ eyebrow, title, sub, center }) {
  const parts = title.split(/\*(.+?)\*/);
  return (
    <Reveal className={`sec-head${center ? ' center' : ''}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : p))}</h2>
      {sub && <p>{sub}</p>}
    </Reveal>
  );
}

export function Section({ id, children, className = '' }) {
  return <section id={id} className={`section ${className}`}>{children}</section>;
}

export function IconBox({ icon: Icon, color, size = 20, className = '' }) {
  return (
    <div className={`icon-box ${className}`} style={color ? { color, background: color + '1f' } : undefined}>
      <Icon size={size} strokeWidth={1.8} />
    </div>
  );
}

export function Divider() {
  return (
    <div className="divider" aria-hidden="true">
      <span />
      <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6Z" /></svg>
      <span />
    </div>
  );
}
