import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Hand, Mic, RefreshCw, Sparkles } from 'lucide-react';
import { PERSON, WISH_MESSAGE } from '../data/content';
import { fireworks, nextOccurrence, isSameMonthDay, vibrate } from '../lib/utils';
import { useToast } from './Toast';
import { Reveal, Section, SectionHead } from './ui';

function useTypewriter(text, run, speed = 28) {
  const [out, setOut] = useState('');
  useEffect(() => {
    if (!run) { setOut(''); return; }
    let i = 0;
    const id = setInterval(() => { i++; setOut(text.slice(0, i)); if (i >= text.length) clearInterval(id); }, speed);
    return () => clearInterval(id);
  }, [text, run, speed]);
  return out;
}

export default function Cake() {
  const toast = useToast();
  const now = new Date();
  const birth = PERSON.birthDate;
  const year = isSameMonthDay(now, birth) ? now.getFullYear() : nextOccurrence(birth, now).getFullYear();
  const digits = String(year - birth.getFullYear()).split('');

  const [lit, setLit] = useState(() => digits.map(() => true));
  const [listening, setListening] = useState(false);
  const stream = useRef(null);
  const raf = useRef(0);
  const audioCtx = useRef(null);
  const allOut = lit.every(l => !l);
  const typed = useTypewriter(WISH_MESSAGE, allOut);

  const stopMic = () => {
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach(t => t.stop());
    stream.current = null;
    audioCtx.current?.close().catch(() => {});
    audioCtx.current = null;
    setListening(false);
  };
  useEffect(() => () => stopMic(), []);

  useEffect(() => {
    if (allOut) { stopMic(); fireworks(2600); vibrate([30, 40, 30]); }
  }, [allOut]);

  const blowOne = () => setLit(prev => {
    const i = prev.findIndex(Boolean); if (i === -1) return prev;
    const n = [...prev]; n[i] = false; return n;
  });

  const startMic = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtx.current = ctx;
      const an = ctx.createAnalyser(); an.fftSize = 512;
      ctx.createMediaStreamSource(s).connect(an);
      const data = new Uint8Array(an.fftSize);
      let strong = 0, cool = 0;
      setListening(true);
      toast('Now blow gently towards your phone', Mic);
      const loop = () => {
        an.getByteTimeDomainData(data);
        let sum = 0; for (const v of data) { const x = (v - 128) / 128; sum += x * x; }
        const rms = Math.sqrt(sum / data.length);
        if (cool > 0) cool--;
        strong = rms > 0.18 ? strong + 1 : Math.max(0, strong - 1);
        if (strong > 6 && cool === 0) { blowOne(); strong = 0; cool = 18; }
        raf.current = requestAnimationFrame(loop);
      };
      loop();
    } catch {
      toast('Microphone not available. Tap the flames instead', Hand);
    }
  };

  const relight = () => { setLit(digits.map(() => true)); };

  return (
    <Section id="wish">
      <SectionHead eyebrow="Make a wish" title="Close your eyes, *wish*, and blow" sub="Blow into the microphone, or tap each flame." center />
      <Reveal className="cake-stage no-tap">
        <div className="cake-glow" style={{ opacity: allOut ? 0.2 : 1 }} />
        <div className="candles">
          {digits.map((dg, i) => (
            <button key={i} className="candle" onClick={() => { if (lit[i]) { vibrate(10); setLit(p => p.map((v, j) => (j === i ? false : v))); } }} aria-label={`Candle ${dg}`}>
              <AnimatePresence>
                {lit[i] ? (
                  <motion.span key="f" className="flame" exit={{ scale: 0, opacity: 0, transition: { duration: 0.3 } }}><i /></motion.span>
                ) : (
                  <motion.span key="s" className="smoke" initial={{ opacity: 0.8, y: 0, scale: 0.6 }} animate={{ opacity: 0, y: -50, scale: 1.6 }} transition={{ duration: 1.6 }} />
                )}
              </AnimatePresence>
              <span className="wick" />
              <span className="digit">{dg}</span>
            </button>
          ))}
        </div>
        <div className="cake">
          <div className="tier top"><span className="drip" /><span className="sprinkles" /></div>
          <div className="tier bottom"><span className="drip" /><span className="cake-text script">{PERSON.nickname}</span></div>
          <div className="plate" />
        </div>
      </Reveal>

      <AnimatePresence mode="wait">
        {!allOut ? (
          <motion.div key="ctl" className="cake-ctl" exit={{ opacity: 0 }}>
            <button className={`btn ${listening ? 'ghost' : 'primary'} block`} onClick={listening ? stopMic : startMic}>
              <Mic size={18} />{listening ? 'Listening… blow now' : 'Blow with microphone'}
            </button>
            <p className="note"><Hand size={13} />Or simply tap the flames</p>
          </motion.div>
        ) : (
          <motion.div key="wish" className="card glow wish-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Sparkles size={22} className="gold" />
            <p className="typed">{typed}<span className="caret" /></p>
            <button className="btn ghost sm" onClick={relight}><RefreshCw size={15} />Light the candles again</button>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}
