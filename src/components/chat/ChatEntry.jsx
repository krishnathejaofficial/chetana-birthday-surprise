import { motion } from 'framer-motion';
import { MessageCircleHeart, ShieldCheck } from 'lucide-react';
import { useChat } from './store';
import { Reveal, Section, SectionHead } from '../ui';

/** Main-page card that opens the private chat. Hidden until the backend URL is set. */
export default function ChatEntry() {
  const c = useChat();
  if (!c?.enabled) return null;
  return (
    <Section id="chat">
      <SectionHead eyebrow="Always one message away" title="Our little *chat*" sub="Just the two of us, whenever you want to talk. Every message is saved safely in a private Google Sheet." />
      <Reveal>
        <motion.button className="chat-card" whileTap={{ scale: 0.97 }} onClick={() => c.setOpen(true)}>
          <span className="cc-icon"><MessageCircleHeart size={28} />{c.unread > 0 && <b>{c.unread}</b>}</span>
          <span className="cc-txt">
            <b>{c.sess ? `Chat with ${c.other === 'Aashu' ? 'Chetana' : c.other}` : 'Open our chat'}</b>
            <small>{c.sess ? (c.unread ? `${c.unread} new message${c.unread > 1 ? 's' : ''}` : 'Tap to open') : 'Sign in with your name and the password'}</small>
          </span>
          <ShieldCheck size={20} className="gold" />
        </motion.button>
      </Reveal>
      <div className="chat-feats">
        <span>Photos & voice notes</span><span>Reply, edit, delete</span><span>Reactions & stars</span><span>Pin & search</span><span>Scheduled messages</span><span>Read receipts</span>
      </div>
    </Section>
  );
}
