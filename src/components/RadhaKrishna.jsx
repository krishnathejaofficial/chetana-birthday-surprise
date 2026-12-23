import { Feather } from 'lucide-react';
import { RADHA_KRISHNA as L } from '../data/content';
import { ScratchPanel } from './ScratchCard';
import { Section, SectionHead } from './ui';

export default function RadhaKrishna() {
  return (
    <Section id="radhakrishna">
      <SectionHead eyebrow="A letter under the gold" title="Like *Radha and Krishna*" sub="Scratch slowly. It is a letter, not a surprise." center />
      <ScratchPanel className="tall rk" label="A  L E T T E R  F O R  Y O U" hint="scratch to read">
        <Feather size={24} className="gold" />
        <div className="rk-letter">
          <p className="rk-greet">{L.greeting}</p>
          {L.paras.map(p => <p key={p.slice(0, 20)}>{p}</p>)}
          <p className="rk-sign">{L.signoff}<span>{L.name}</span></p>
        </div>
      </ScratchPanel>
    </Section>
  );
}
