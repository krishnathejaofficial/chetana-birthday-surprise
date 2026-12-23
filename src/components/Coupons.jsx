import { motion } from 'framer-motion';
import { Check, Ticket } from 'lucide-react';
import { COUPONS, PERSON } from '../data/content';
import { useLocalStorage } from '../hooks';
import { burst, pad, vibrate } from '../lib/utils';
import { useToast } from './Toast';
import { Section, SectionHead } from './ui';

export default function Coupons() {
  const [used, setUsed] = useLocalStorage('careerCoupons', {});
  const toast = useToast();

  const redeem = (i, e) => {
    if (used[i]) return;
    const r = e.currentTarget.getBoundingClientRect();
    setUsed({ ...used, [i]: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) });
    burst({ particleCount: 50, spread: 60, origin: { x: (r.left + r.width / 2) / innerWidth, y: r.top / innerHeight } });
    vibrate(15);
    toast('Redeemed! Send a screenshot whenever you need it', Ticket);
  };

  return (
    <Section id="coupons">
      <SectionHead eyebrow="Career coupons" title="Yours to *redeem*" sub="Real promises for your career. If you ever need one, tap it and send a screenshot." />
      <div className="coupons no-tap">
        {COUPONS.map((c, i) => (
          <motion.div
            key={c.title}
            className={`coupon${used[i] ? ' used' : ''}`}
            initial={{ opacity: 0, x: i % 2 ? 40 : -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="coupon-left">
              <small>No. {pad(i + 1)}</small>
              <Ticket size={20} />
            </div>
            <div className="coupon-main">
              <b>{c.title}</b>
              <span>{c.note}</span>
              <em>From {PERSON.from.split(' ')[0]} · No expiry</em>
            </div>
            {used[i] ? (
              <motion.span className="stamp-used" initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                Redeemed<small><Check size={11} />{used[i]}</small>
              </motion.span>
            ) : (
              <button className="coupon-btn" onClick={e => redeem(i, e)}>Redeem</button>
            )}
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
