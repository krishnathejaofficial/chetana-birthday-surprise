import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cake, Sparkles, Star, Volume2 } from 'lucide-react';
import { HER_PHOTOS, PERSON, PHOTOS } from '../data/content';
import { DAY, isSameMonthDay, nextOccurrence, ordinal } from '../lib/utils';

/** Deterministic pseudo-random in [0, 1), so the sky looks the same on every render. */
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

const STARS = Array.from({ length: 54 }, (_, i) => ({
  left: `${rnd(i, 1) * 100}%`, top: `${rnd(i, 2) * 100}%`,
  size: 1 + rnd(i, 3) * 2.2, delay: -rnd(i, 4) * 5, dur: 2.5 + rnd(i, 5) * 4
}));
const HEARTS = Array.from({ length: 16 }, (_, i) => ({
  left: `${4 + rnd(i, 6) * 92}%`, size: 10 + rnd(i, 7) * 16,
  delay: -rnd(i, 8) * 16, dur: 11 + rnd(i, 9) * 9, sway: (rnd(i, 10) - 0.5) * 80, gold: i % 4 === 0
}));

const SEAL_TEXT = 'TAP TO OPEN \u2022 HAPPY BIRTHDAY \u2022 ';

/** Opening scene: preload, then a 3D orbit of her portraits above a sealed envelope. */
export default function Intro({ onOpen }) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let done = 0;
    const all = [...HER_PHOTOS, ...PHOTOS];
    const tick = () => { done++; setProgress(done / all.length); if (done >= all.length) setTimeout(() => setReady(true), 350); };
    all.forEach(p => { const img = new Image(); img.onload = img.onerror = tick; img.src = p.src; });
    const fallback = setTimeout(() => setReady(true), 6000);
    return () => clearTimeout(fallback);
  }, []);

  const chip = useMemo(() => {
    const now = new Date();
    const b = PERSON.birthDate;
    if (isSameMonthDay(now, b)) return `It's your ${ordinal(now.getFullYear() - b.getFullYear())} birthday today`;
    const next = nextOccurrence(b, now);
    const days = Math.ceil((next - now) / DAY);
    return `${days} ${days === 1 ? 'day' : 'days'} to your ${ordinal(next.getFullYear() - b.getFullYear())}`;
  }, []);

  // Birthday season (a month either side): "Happy Birthday". The rest of the year: "Hello again".
  const season = useMemo(() => {
    const now = new Date(), b = PERSON.birthDate;
    const toNext = (nextOccurrence(b, now) - now) / DAY;
    const since = (now - new Date(now.getFullYear(), b.getMonth(), b.getDate())) / DAY;
    return isSameMonthDay(now, b) || toNext <= 31 || (since >= 0 && since <= 31);
  }, []);

  const handleOpen = () => {
    if (open) return;
    setOpen(true);
    onOpen?.('start'); // starts music inside the tap gesture
    setTimeout(() => { setGone(true); onOpen?.('done'); }, 2100);
  };

  const fadeOut = { opacity: 0, y: -16, transition: { duration: 0.45, delay: 0 } };

  return (
    <AnimatePresence>
      {!gone && (
        <motion.div className={`intro${open ? ' is-open' : ''}`} exit={{ opacity: 0, scale: 1.06 }} transition={{ duration: 0.9 }}>
          <div className="intro-sky" aria-hidden="true">
            <div className="aurora a1" /><div className="aurora a2" /><div className="aurora a3" />
            {STARS.map((s, i) => (
              <i key={i} className="star" style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` }} />
            ))}
            {HEARTS.map((h, i) => (
              <span key={i} className={`rise${h.gold ? ' gold' : ''}`} style={{ left: h.left, animationDelay: `${h.delay}s`, animationDuration: `${h.dur}s`, '--sway': `${h.sway}px` }}>
                {i % 3 === 0 ? <Sparkles size={h.size} /> : <Star size={h.size * 0.8} fill="currentColor" strokeWidth={0} />}
              </span>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {!ready ? (
              <motion.div key="load" className="intro-loading" exit={{ opacity: 0, y: -10 }}>
                <motion.div className="beat" animate={{ scale: [1, 1.18, 1, 1.12, 1] }} transition={{ duration: 1.3, repeat: Infinity }}>
                  <Sparkles size={40} />
                </motion.div>
                <div className="load-bar"><i style={{ width: `${Math.round(progress * 100)}%` }} /></div>
                <p>Wrapping your surprise…</p>
              </motion.div>
            ) : (
              <motion.div key="env" className="intro-inner" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <motion.div
                  className="orbit-wrap"
                  initial={{ opacity: 0, scale: 0.5, y: 40 }}
                  animate={open ? { opacity: 0, scale: 2.1, y: -30 } : { opacity: 1, scale: 1, y: 0 }}
                  transition={open ? { duration: 1.1, ease: [0.5, 0, 0.2, 1] } : { duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <div className="orbit-floor" />
                  <div className="orbit-scene">
                    <div className="orbit-ring">
                      {HER_PHOTOS.map((p, i) => (
                        <div key={p.src} className="orbit-card" style={{ '--i': i }}>
                          <div className="oc-face front">
                            <img src={p.src} alt="" style={{ objectPosition: p.pos }} draggable={false} />
                            <Star size={9} fill="currentColor" strokeWidth={0} />
                          </div>
                          <div className="oc-face back">
                            <Sparkles size={16} />
                            <span>{p.caption}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>

                <motion.span className="eyebrow" initial={{ opacity: 0, y: 16 }} animate={open ? fadeOut : { opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8 }}>
                  A little surprise for
                </motion.span>
                <motion.h1 className="intro-name" initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }} animate={open ? fadeOut : { opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.7, duration: 1 }}>
                  <span className="intro-oops"><s>{PERSON.oldNickname}</s><span>… sorry,</span></span>
                  {PERSON.fullName}
                </motion.h1>

                <div className="env-stage">
                  <div className="env-rays" aria-hidden="true" />
                  <motion.div
                    className={`envelope${open ? ' open' : ''}`}
                    initial={{ opacity: 0, y: 40, rotate: -3, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                    transition={{ delay: 0.9, type: 'spring', stiffness: 110, damping: 14 }}
                  >
                    <div className="env-back" />
                    <div className="env-letter">
                      <small>For you</small>
                      <span className="script">{season ? 'Happy Birthday' : 'Hello again'}</span>
                      <em>{PERSON.nickname}</em>
                    </div>
                    <div className="env-front" />
                    <div className="env-flap" />
                    <svg className="seal-ring" viewBox="0 0 120 120" aria-hidden="true">
                      <defs><path id="sealPath" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
                      <text><textPath href="#sealPath" textLength="289" lengthAdjust="spacing">{SEAL_TEXT + SEAL_TEXT}</textPath></text>
                    </svg>
                    <button className="seal" onClick={handleOpen} aria-label="Open your surprise">
                      <Star size={26} fill="currentColor" strokeWidth={0} />
                    </button>
                  </motion.div>
                </div>

                <motion.p className="intro-hint" initial={{ opacity: 0 }} animate={open ? { opacity: 0 } : { opacity: 1 }} transition={{ delay: open ? 0 : 1.4 }}>
                  <Volume2 size={15} /> Tap the seal, with your sound on
                </motion.p>
                <motion.div className="intro-chip" initial={{ opacity: 0, y: 10 }} animate={open ? { opacity: 0 } : { opacity: 1, y: 0 }} transition={{ delay: open ? 0 : 1.6 }}>
                  <Cake size={14} /> {chip} <Sparkles size={13} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {open && (
              <motion.div
                className="intro-flash"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0, 0.95, 0], scale: [0.4, 1.6, 2.4] }}
                transition={{ duration: 1.4, delay: 0.7, times: [0, 0.35, 1] }}
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
