import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Cake as CakeIcon } from 'lucide-react';
import { MUSIC, PERSON } from './data/content';
import { bigBurst, isSameMonthDay } from './lib/utils';
import { useScrollLock } from './hooks';
import { useToast } from './components/Toast';
import Ambient from './components/Ambient';
import TapHearts from './components/TapHearts';
import Intro from './components/Intro';
import { Footer, Marquee, TabBar, TopBar } from './components/Chrome';
import Hero from './components/Hero';
import LiveAge from './components/LiveAge';
import Gallery from './components/Gallery';
import Reasons from './components/Reasons';
import LoveJar from './components/LoveJar';
import Cake from './components/Cake';
import ScratchCard from './components/ScratchCard';
import OpenWhen from './components/OpenWhen';
import Gift from './components/Gift';
import Coupons from './components/Coupons';
import Memories, { MemoryBox, MemoryGate } from './components/Memories';
import Corner, { ToolSheet } from './components/Corner';
import Helix from './components/Helix';
import Chemistry from './components/Chemistry';
import Wrapped from './components/Wrapped';
import BirthdayMoment from './components/BirthdayMoment';
import Flight from './components/Flight';
import Microscope from './components/Microscope';
import Petri from './components/Petri';
import LabNotebook from './components/LabNotebook';
import Certificate from './components/Certificate';
import MemoryMatch from './components/MemoryMatch';
import Strengths from './components/Strengths';
import Wishes from './components/Wishes';
import { ChatProvider } from './components/chat/store';
import ChatEntry from './components/chat/ChatEntry';
import Chat from './components/chat/Chat';

export default function App() {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [tool, setTool] = useState(null);
  const [view, setView] = useState('main'); // 'main' = birthday from a friend, 'memories' = private section
  const [gate, setGate] = useState(false);
  const toast = useToast();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useScrollLock(!started);

  useEffect(() => {
    const a = audio.current;
    a.volume = 0.45;
    const on = () => setPlaying(true), off = () => setPlaying(false);
    a.addEventListener('play', on); a.addEventListener('pause', off);
    return () => { a.removeEventListener('play', on); a.removeEventListener('pause', off); };
  }, []);

  // Mode drives the ambience: sparkles on the birthday page, hearts only inside Memories.
  useEffect(() => {
    document.documentElement.dataset.mode = view === 'memories' ? 'memories' : 'friend';
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);

  const openGate = useCallback(() => setGate(true), []);
  const closeGate = useCallback(() => setGate(false), []);
  const enterMemories = () => { setGate(false); setView('memories'); };

  const play = () => audio.current.play().catch(() => {});
  const toggle = () => (audio.current.paused ? play() : audio.current.pause());

  const onIntro = useCallback(stage => {
    if (stage === 'start') play();
    if (stage === 'done') {
      setStarted(true);
      bigBurst();
      if (isSameMonthDay(new Date(), PERSON.birthDate)) setTimeout(() => toast(`Happy birthday, ${PERSON.nickname}!`, CakeIcon), 900);
    }
  }, [toast]);

  return (
    <ChatProvider>
      <Ambient />
      <TapHearts />
      <audio ref={audio} src={MUSIC.src} loop preload="auto" />
      <Intro onOpen={onIntro} />
      <motion.div className="scroll-progress" style={{ scaleX: progress }} />
      <TopBar playing={playing} onToggle={toggle} />

      {view === 'main' ? (
        <main className="app">
          <Hero started={started} />
          <Marquee />
          <LiveAge onOpenTool={setTool} />
          <Helix />
          <Wrapped />
          <Strengths />
          <Gallery />
          <Reasons />
          <Chemistry />
          <LoveJar />
          <MemoryMatch />
          <Helix />
          <Cake />
          <ScratchCard />
          <ChatEntry />
          <OpenWhen />
          <Gift />
          <Coupons />
          <Wishes />
          <Helix label="The lab" />
          <LabNotebook />
          <Microscope />
          <Petri />
          <Certificate />
          <Helix />
          <Flight />
          <MemoryBox onOpen={openGate} />
          <Helix />
          <Corner onOpenTool={setTool} />
          <Footer />
        </main>
      ) : (
        <Memories onExit={() => setView('main')} />
      )}

      <TabBar visible={started && view === 'main'} onOpenMemories={openGate} />
      <BirthdayMoment ready={started} />
      <MemoryGate open={gate} onClose={closeGate} onEnter={enterMemories} />
      <ToolSheet tool={tool} onClose={() => setTool(null)} />
      <Chat />
    </ChatProvider>
  );
}
