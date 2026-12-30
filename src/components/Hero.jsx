import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Briefcase, Cake, ChevronDown, Clock, FlaskConical, Flower2, Gamepad2, GraduationCap, Moon, PartyPopper, Plane, Smile, Sparkles, Star } from 'lucide-react';
import { DAILY_LINES, HER_PHOTOS, PERSON, SPECIAL_DAYS } from '../data/content';
import { DAY, isBirthdayNow, isSameMonthDay, nextOccurrence, ordinal, pad } from '../lib/utils';
import { Sun, Sunrise, Sunset } from 'lucide-react';
import { useNow } from '../hooks';
import DayNote from './DayNote';

const stagger = { show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } };
const TAG_ICONS = { elegant: Flower2, smile: Smile, science: FlaskConical, night: Moon, pro: Briefcase, fun: Gamepad2 };
const SLIDE_MS = 2600;

/** Auto-playing, swipeable portrait stage: arched main frame with the neighbours fanned behind it. */
function PortraitStage({ started, isBday, turning, photoY, photoScale }) {
  const n = HER_PHOTOS.length;
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = d => setIdx(i => (i + d + n) % n);

  useEffect(() => {
    if (!started || paused) return;
    const t = setTimeout(() => go(1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [idx, started, paused]);

  useEffect(() => {
    const v = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', v);
    return () => document.removeEventListener('visibilitychange', v);
  }, []);

  const cur = HER_PHOTOS[idx];
  const prev = HER_PHOTOS[(idx - 1 + n) % n];
  const next = HER_PHOTOS[(idx + 1) % n];
  const Icon = TAG_ICONS[cur.tag] || Sparkles;

  return (
    <motion.div className="hero-stage" variants={item}>
      <div className="stage-bg">
        <AnimatePresence initial={false}>
          <motion.img key={idx} src={cur.src} alt="" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }} />
        </AnimatePresence>
      </div>

      {[['left', prev, -1], ['right', next, 1]].map(([side, p, d]) => (
        <motion.button
          key={side}
          className={`side-card ${side}`}
          onClick={() => go(d)}
          aria-label={d < 0 ? 'Previous photo' : 'Next photo'}
          initial={{ opacity: 0, x: 0, rotate: 0 }}
          animate={started ? { opacity: 1, x: d * 108, rotate: d * 9 } : { opacity: 0, x: 0, rotate: 0 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 90, damping: 14 }}
        >
          <AnimatePresence initial={false}>
            <motion.img key={p.src} src={p.src} alt="" style={{ objectPosition: p.pos }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} />
          </AnimatePresence>
        </motion.button>
      ))}

      <motion.div
        className="hero-photo"
        style={{ y: photoY, scale: photoScale }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.3}
        onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 50) go(info.offset.x < 0 ? 1 : -1); }}
        onTap={() => setPaused(p => !p)}
      >
        <div className="halo" />
        <div className="frame">
          <div className="frame-in">
            <AnimatePresence initial={false}>
              <motion.img
                key={idx}
                src={cur.src}
                alt={`${PERSON.fullName}: ${cur.caption}`}
                draggable={false}
                style={{ objectPosition: cur.pos }}
                initial={{ opacity: 0, scale: 1.15 }}
                animate={{ opacity: 1, scale: 1.02 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 0.6 }, scale: { duration: SLIDE_MS / 1000 + 1.5, ease: 'linear' } }}
              />
            </AnimatePresence>
            <div className="frame-shade" />
            <AnimatePresence mode="wait">
              <motion.div key={idx} className="frame-cap" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.45 }}>
                <Icon size={14} />{cur.caption}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <Star className="float f1" size={18} fill="currentColor" strokeWidth={0} />
        <Sparkles className="float f2" size={22} />
        <Star className="float f3" size={12} fill="currentColor" strokeWidth={0} />
        <div className="hero-badge"><Cake size={16} />{isBday ? `Happy ${ordinal(turning)} birthday` : `Turning ${turning}`}</div>
      </motion.div>

      <div className="stage-dots" role="tablist" aria-label="Photos">
        {HER_PHOTOS.map((p, i) => (
          <button key={p.src} className={i === idx ? 'on' : ''} onClick={() => setIdx(i)} aria-label={p.caption} aria-selected={i === idx}>
            {i === idx && <i key={idx} className={paused || !started ? 'hold' : ''} style={{ animationDuration: `${SLIDE_MS}ms` }} />}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

/** "Good morning, Chetana · Happy Saturday, 26 December 2026", plus a line for today and the birthday countdown. */
function Greeting({ now, daysLeft, turning, isBday }) {
  const h = now.getHours();
  const [hello, Icon] = h < 4 ? ['Up late', Moon] : h < 12 ? ['Good morning', Sunrise] : h < 17 ? ['Good afternoon', Sun] : h < 21 ? ['Good evening', Sunset] : ['Good night', Moon];
  const weekday = now.toLocaleDateString('en-GB', { weekday: 'long' });
  const date = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const mmdd = `${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / DAY);
  const line = SPECIAL_DAYS[mmdd] || DAILY_LINES[(doy + now.getFullYear()) % DAILY_LINES.length];
  const left = isBday ? 'It is your birthday today!'
    : daysLeft === 1 ? `Tomorrow you turn ${turning}!`
    : `${daysLeft} days to your ${ordinal(turning)} birthday`;
  return (
    <motion.div className="hello-card" variants={item}>
      <div className="greet-top"><Icon size={16} /><b>{hello}, {PERSON.nickname}</b></div>
      <p className="greet-date">Happy {weekday}, {date}</p>
      <p className="greet-line">{line}</p>
      <span className="greet-left"><Cake size={13} />{left}</span>
      <DayNote />
    </motion.div>
  );
}

const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.2, 0.7, 0.2, 1] } } };

export default function Hero({ started }) {
  const now = useNow(1000);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const birth = PERSON.birthDate;
  const isBday = isBirthdayNow(now, birth);
  const next = nextOccurrence(birth, now);
  const diff = next - now;
  const turning = (isSameMonthDay(now, birth) ? now.getFullYear() : next.getFullYear()) - birth.getFullYear();
  // From 2 to 31 January: "Day N of your 23rd year" instead of a 365-day countdown.
  const thisBday = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
  const daysInto = Math.floor((now - thisBday) / DAY);
  const afterGlow = !isBday && daysInto >= 1 && daysInto <= 30;
  const age = now.getFullYear() - birth.getFullYear() - (now < thisBday ? 1 : 0);
  const daysLeft = Math.ceil((next - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / DAY);
  // Birthday season: a month before to a month after. The rest of the year the hero says hello instead.
  const season = isBday || afterGlow || daysLeft <= 31;
  const cd = [
    [Math.floor(diff / DAY), 'Days'],
    [Math.floor(diff / 36e5) % 24, 'Hours'],
    [Math.floor(diff / 6e4) % 60, 'Mins'],
    [Math.floor(diff / 1e3) % 60, 'Secs']
  ];

  return (
    <section id="home" className="section hero" ref={ref}>
      <motion.div className="hero-inner" variants={stagger} initial="hidden" animate={started ? 'show' : 'hidden'} style={{ opacity: fade }}>
        <Greeting now={now} daysLeft={daysLeft} turning={turning} isBday={isBday} />

        <PortraitStage started={started} isBday={isBday} turning={turning} photoY={photoY} photoScale={photoScale} />

        <motion.span className="eyebrow" variants={item}>{season ? '1st January' : `${ordinal(age)} year and counting`}</motion.span>
        <motion.h1 variants={item}>
          <span className="script">{season ? 'Happy Birthday' : 'Hello again'}</span>
          <span className="name">{PERSON.fullName}</span>
        </motion.h1>
        <motion.p className="lead" variants={item}>
          {season
            ? 'To one of the most talented, confident and sharp people I know. A great decision maker, my best advisor, and the owner of a memory that never misses a thing.'
            : 'Talented, confident, sharp, and still my best advisor. Whenever you open this page, it will be here, cheering for you.'}
        </motion.p>

        {isBday ? (
          <motion.div className="bday-today" variants={item}>Today is all about you. Enjoy every moment!</motion.div>
        ) : afterGlow ? (
          <motion.div className="bday-today after" variants={item}>
            <b>Day {daysInto + 1}</b> of your {ordinal(age)} year. Make it a great one!
          </motion.div>
        ) : (
          <>
            <motion.div className="countdown" variants={item}>
              {cd.map(([v, l]) => (
                <div className="cd" key={l}>
                  <motion.b key={v} initial={{ y: -8, opacity: 0.3 }} animate={{ y: 0, opacity: 1 }}>{pad(v)}</motion.b>
                  <span>{l}</span>
                </div>
              ))}
            </motion.div>
            <motion.p className="cd-label" variants={item}><Clock size={15} />until your {ordinal(turning)} birthday</motion.p>
          </>
        )}

        <motion.div className="hero-tags" variants={item}>
          <span><FlaskConical size={13} />Biotech brain</span>
          <span><GraduationCap size={13} />Future scientist</span>
          <span><Plane size={13} />PhD abroad</span>
        </motion.div>

        <motion.a href="#age" className="btn primary" variants={item} whileTap={{ scale: 0.96 }}>
          Start the celebration <PartyPopper size={18} />
        </motion.a>
        <ChevronDown className="scroll-cue" size={22} />
      </motion.div>
    </section>
  );
}
