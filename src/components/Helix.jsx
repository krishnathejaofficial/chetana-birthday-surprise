import { useEffect, useRef } from 'react';

const PAIRS = 22;

/** DNA double helix divider that twists as the page scrolls. */
export default function Helix({ label }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0, on = false;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--p', ((r.top + scrollY) * 0.0007 + scrollY * 0.0016).toFixed(4));
    };
    const onScroll = () => { if (on && !raf) raf = requestAnimationFrame(update); };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) update(); });
    io.observe(el);
    addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="helix-wrap" aria-hidden="true">
      <div className="helix" ref={ref}>
        {Array.from({ length: PAIRS }, (_, i) => (
          <span className="bp" key={i} style={{ '--i': i }}>
            <i className="rung" /><i className="a" /><i className="b" />
          </span>
        ))}
      </div>
      {label && <small className="helix-label">{label}</small>}
    </div>
  );
}
