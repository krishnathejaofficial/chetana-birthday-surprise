import { useCallback, useRef, useState } from 'react';
import { Microscope as MicIcon, RotateCcw } from 'lucide-react';
import { SPECIMENS } from '../data/science';
import { burst, vibrate } from '../lib/utils';
import { useToast } from './Toast';
import { Reveal, Section, SectionHead } from './ui';

// Fixed "cells" so the slide looks the same every visit.
const CELLS = Array.from({ length: 26 }, (_, i) => {
  const r = (n) => ((Math.sin(i * 91.7 + n * 13.3) + 1) / 2);
  return { x: r(1) * 100, y: r(2) * 100, s: 18 + r(3) * 34, h: Math.round(300 + r(4) * 80) };
});
const LENS = 64; // radius in px

export default function Microscope() {
  const slide = useRef(null);
  const [pos, setPos] = useState({ x: 50, y: 50, px: 0, py: 0, on: false });
  const [found, setFound] = useState([]);
  const toast = useToast();

  const move = useCallback(e => {
    const r = slide.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(r.width, e.clientX - r.left));
    const py = Math.max(0, Math.min(r.height, e.clientY - r.top));
    setPos({ px, py, x: (px / r.width) * 100, y: (py / r.height) * 100, on: true });
    SPECIMENS.forEach((s, i) => {
      const dx = (s.x / 100) * r.width - px, dy = (s.y / 100) * r.height - py;
      if (Math.hypot(dx, dy) < LENS * 0.55) {
        setFound(f => {
          if (f.includes(i)) return f;
          vibrate(12);
          const next = [...f, i];
          if (next.length === SPECIMENS.length) {
            burst({ origin: { x: (r.left + px) / innerWidth, y: (r.top + py) / innerHeight } });
            toast('All specimens identified. Excellent lab work!', MicIcon);
          }
          return next;
        });
      }
    });
  }, [toast]);

  const down = e => { e.currentTarget.setPointerCapture?.(e.pointerId); move(e); };
  const clip = `circle(${LENS}px at ${pos.px}px ${pos.py}px)`;

  return (
    <Section id="microscope">
      <SectionHead eyebrow="Under the microscope" title="What I see when I *look closer*" sub="Drag the lens around the slide. Six words are hiding in the sample." />
      <Reveal className="scope card no-tap">
        <div
          className={`slide${pos.on ? ' active' : ''}`}
          ref={slide}
          onPointerDown={down}
          onPointerMove={e => (e.buttons || e.pointerType === 'mouse') && move(e)}
          style={{ touchAction: 'none' }}
          role="application"
          aria-label="Microscope slide. Drag to look for hidden words."
        >
          <div className="slide-layer blur">
            {CELLS.map((c, i) => <span key={i} className="cell" style={{ left: `${c.x}%`, top: `${c.y}%`, width: c.s, height: c.s, '--h': c.h }} />)}
          </div>
          <div className="slide-layer sharp" style={{ clipPath: pos.on ? clip : 'circle(0px at 50% 50%)' }}>
            {CELLS.map((c, i) => <span key={i} className="cell" style={{ left: `${c.x}%`, top: `${c.y}%`, width: c.s, height: c.s, '--h': c.h }} />)}
            {SPECIMENS.map((s, i) => <b key={s.word} className={`spec${found.includes(i) ? ' got' : ''}`} style={{ left: `${s.x}%`, top: `${s.y}%` }}>{s.word}</b>)}
          </div>
          {pos.on && <div className="lens" style={{ left: pos.px, top: pos.py, width: LENS * 2, height: LENS * 2 }}><i /><i /></div>}
          {!pos.on && <div className="slide-hint"><MicIcon size={22} />Touch and drag</div>}
        </div>
        <div className="scope-foot">
          <div className="found-list">
            {SPECIMENS.map((s, i) => <span key={s.word} className={found.includes(i) ? 'got' : ''}>{found.includes(i) ? s.word : '?'.repeat(Math.min(5, s.word.length))}</span>)}
          </div>
          <div className="scope-meta">
            <b>{found.length}/{SPECIMENS.length}</b> found
            {found.length > 0 && <button className="icon-btn" onClick={() => setFound([])} aria-label="Reset"><RotateCcw size={16} /></button>}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
