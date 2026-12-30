import { motion } from 'framer-motion';
import { Section, SectionHead } from './ui';

export default function GiftBox() {
  return (
    <Section id="giftbox">
      <SectionHead eyebrow="Your 22nd birthday" title="The *surprise box*" sub="Twenty-three little gifts, numbered one by one and packed with care." center />
      <motion.div className="giftbox" initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
        <img src="/images/gift-box.jpg" alt="The birthday gift box with numbered presents" />
      </motion.div>
    </Section>
  );
}
