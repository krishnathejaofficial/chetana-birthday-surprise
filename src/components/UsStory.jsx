import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'framer-motion';
import { Heart, Pause, Play } from 'lucide-react';
import { PERSON, US_STORY } from '../data/content';
import { DAY, burst, pad } from '../lib/utils';
import { Section, SectionHead } from './ui';

const DURATION = 5200;

/** "The two of us": an Instagram-style story of couple photos, a filmstrip, and a parallax finale. */
export default function UsStory() {
  const n = US_STORY.length;
  const [idx, setIdx] = useState(0);
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false);
  const [liked, setLiked] = useState({});
  const [pop, setPop] = useState(0);
  const card = useRef(null);
  const strip = useRef(null);
  const thumbs = useRef([]);
  const press = useRef({});
  const remaining = useRef(DURATION);
  const startedAt = useRef(0);
  const inView = useInView(card, { amount: 0.55 });
  const running = inView && !held && !paused;

  const go = d => setIdx(i => (i + d + n) % n);

  // Reset the clock for each new frame (declared before the timer so it runs first).
  useEffect(() => { remaining.current = DURATION; }, [idx]);
  useEffect(() => {
    if (!running) return;
    startedAt.current = Date.now();
    const t = setTimeout(() => go(1), remaining.current);
    return () => { clearTimeout(t); remaining.current -= Date.now() - startedAt.current; };
  }, [running, idx]);

  // Keep the active thumbnail centred without scrolling the page.
  useEffect(() => {
    const s = strip.current, t = thumbs.current[idx];
    if (s && t) s.scrollTo({ left: t.offsetLeft - s.clientWidth / 2 + t.clientWidth / 2, behavior: 'smooth' });
    const next = new Image(); next.src = US_STORY[(idx + 1) % n].src;
  }, [idx]);

  const onDown = e => {
    press.current = { x: e.clientX, long: false, timer: setTimeout(() => { press.current.long = true; setHeld(true); }, 220) };
  };
  const onUp = e => {
    const p = press.current;
    clearTimeout(p.timer);
    setHeld(false);
    if (p.long || p.x == null) return;
    const dx = e.clientX - p.x;
    if (Math.abs(dx) > 40) return go(dx < 0 ? 1 : -1);
    const r = card.current.getBoundingClientRect();
    go(e.clientX - r.left < r.width * 0.35 ? -1 : 1);
    press.current = {};
  };
  const onCancel = () => { clearTimeout(press.current.timer); press.current = {}; setHeld(false); };
  const stop = e => e.stopPropagation();

  const like = () => {
    const on = !liked[idx];
    setLiked(l => ({ ...l, [idx]: on }));
    if (on) { setPop(p => p + 1); burst({ particleCount: 50, origin: { y: 0.55 } }); }
  };

  const cur = US_STORY[idx];
  const together = Math.max(0, Math.round((PERSON.togetherUntil - PERSON.togetherSince) / DAY));

  return (
    <Section id="us" className="us">
      <SectionHead eyebrow="A chapter we shared" title="The two of *us*" sub="Tap to move, hold to pause, swipe to look through the moments." />

      <motion.div
        ref={card}
        className="story"
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onPointerLeave={onCancel}
        onContextMenu={e => e.preventDefault()}
      >
        <AnimatePresence initial={false}>
          <motion.img
            key={idx}
            className="story-img"
            src={cur.src}
            alt={cur.title}
            draggable={false}
            style={{ objectPosition: cur.pos }}
            initial={{ opacity: 0, scale: 1.14 }}
            animate={{ opacity: 1, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.7 }, scale: { duration: DURATION / 1000 + 1, ease: 'linear' } }}
          />
        </AnimatePresence>
        <div className="story-shade" />

        <div className="story-bars">
          {US_STORY.map((s, i) => (
            <span key={s.src} className={i < idx ? 'done' : ''}>
              {i === idx && <i key={idx} style={{ animationDuration: `${DURATION}ms`, animationPlayState: running ? 'running' : 'paused' }} />}
            </span>
          ))}
        </div>

        <div className="story-top">
          <div className="story-avatar"><img src={US_STORY[1].src} alt="" /></div>
          <div className="story-who">
            <b>{PERSON.from.split(' ')[0]} <Heart size={11} fill="currentColor" strokeWidth={0} /> {PERSON.nickname}</b>
            <span>Chapter {pad(idx + 1)} of {pad(n)}</span>
          </div>
          <button className="story-btn" onPointerDown={stop} onPointerUp={stop} onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play' : 'Pause'}>
            {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={idx} className="story-cap" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.5, delay: 0.15 }}>
            <small>{pad(idx + 1)}</small>
            <h3>{cur.title}</h3>
            <p>{cur.line}</p>
          </motion.div>
        </AnimatePresence>

        <button className={`story-like${liked[idx] ? ' on' : ''}`} onPointerDown={stop} onPointerUp={stop} onClick={like} aria-label="Love this moment">
          <Heart size={22} fill={liked[idx] ? 'currentColor' : 'none'} />
        </button>

        <AnimatePresence>
          {pop > 0 && (
            <motion.div key={pop} className="story-pop" initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.25, 1], opacity: [0, 1, 0] }} transition={{ duration: 1, times: [0, 0.3, 1] }}>
              <Heart size={96} fill="currentColor" strokeWidth={0} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {(held || paused) && (
            <motion.div className="story-paused" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Pause size={14} fill="currentColor" /> Paused
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="story-strip" ref={strip}>
        {US_STORY.map((s, i) => (
          <button key={s.src} ref={el => (thumbs.current[i] = el)} className={i === idx ? 'on' : ''} onClick={() => setIdx(i)} aria-label={s.title}>
            <img src={s.src} alt="" style={{ objectPosition: s.pos }} loading="lazy" />
            {liked[i] && <Heart size={12} fill="currentColor" strokeWidth={0} />}
          </button>
        ))}
      </div>

      <Finale together={together} />
    </Section>
  );
}

function Finale({ together }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);
  return (
    <motion.div
      ref={ref}
      className="us-finale"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9 }}
    >
      <motion.img src={US_STORY[US_STORY.length - 1].src} alt="Hand in hand" style={{ y }} loading="lazy" />
      <div className="us-finale-in">
        <span className="eyebrow">Hand in hand</span>
        <b>{together.toLocaleString('en-IN')}</b>
        <p>days we walked together. Thank you for every one of them.</p>
        <span className="script">Always wishing you the best</span>
      </div>
    </motion.div>
  );
}
