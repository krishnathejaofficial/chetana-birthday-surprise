import { useMemo, useState } from 'react';
import { Beaker, Calculator, Copy, Dna, FlaskConical, Gauge, Grid3x3, Microscope, Percent as PercentIcon, TestTubes, Waves } from 'lucide-react';
import { Buffers, CellCount, MasterMix, OD600, Percent } from './LabMore';
import { numOr, smartNum } from '../../lib/utils';
import { useToast } from '../Toast';
import { Field, Note, StatGrid, Tabs, UnitField } from './shared';

const CONC = { M: 1, mM: 1e-3, 'µM': 1e-6, nM: 1e-9 };
const VOL = { L: 1, mL: 1e-3, 'µL': 1e-6 };

function massLabel(g) {
  if (!Number.isFinite(g) || g <= 0) return '–';
  if (g >= 1) return `${smartNum(g)} g`;
  if (g >= 1e-3) return `${smartNum(g * 1e3)} mg`;
  if (g >= 1e-6) return `${smartNum(g * 1e6)} µg`;
  return `${smartNum(g * 1e9)} ng`;
}
function volLabel(l) {
  if (!Number.isFinite(l) || l <= 0) return '–';
  if (l >= 1) return `${smartNum(l)} L`;
  if (l >= 1e-3) return `${smartNum(l * 1e3)} mL`;
  return `${smartNum(l * 1e6)} µL`;
}

function Molarity() {
  const [mw, setMw] = useState('58.44');
  const [c, setC] = useState('100'); const [cu, setCu] = useState('mM');
  const [v, setV] = useState('500'); const [vu, setVu] = useState('mL');
  const grams = numOr(mw) * numOr(c) * CONC[cu] * numOr(v) * VOL[vu];
  return (
    <>
      <Field label="Molecular weight (g/mol)" id="mw" type="number" inputMode="decimal" value={mw} onChange={e => setMw(e.target.value)} hint="NaCl 58.44 · Tris 121.14 · Glucose 180.16 · EDTA·2H₂O 372.24" />
      <div className="row">
        <UnitField label="Concentration" id="mc" value={c} onChange={setC} unit={cu} units={Object.keys(CONC)} onUnit={setCu} />
        <UnitField label="Final volume" id="mv" value={v} onChange={setV} unit={vu} units={Object.keys(VOL)} onUnit={setVu} />
      </div>
      <div className="answer">
        <small>Weigh out</small>
        <b>{massLabel(grams)}</b>
        <span>dissolve and make up to {v || 0} {vu}</span>
      </div>
      <Note>mass = concentration × volume × molecular weight</Note>
    </>
  );
}

function Dilution() {
  const [c1, setC1] = useState('10'); const [v1, setV1] = useState('');
  const [c2, setC2] = useState('1'); const [v2, setV2] = useState('50');
  const vals = { c1: numOr(c1, NaN), v1: numOr(v1, NaN), c2: numOr(c2, NaN), v2: numOr(v2, NaN) };
  const missing = Object.keys(vals).filter(k => !Number.isFinite(vals[k]));
  let solved = null;
  if (missing.length === 1) {
    const { c1: a, v1: b, c2: x, v2: y } = vals;
    solved = { c1: (x * y) / b, v1: (x * y) / a, c2: (a * b) / y, v2: (a * b) / x }[missing[0]];
  }
  const V1 = missing[0] === 'v1' ? solved : vals.v1;
  const V2 = missing[0] === 'v2' ? solved : vals.v2;
  const names = { c1: 'Stock concentration (C1)', v1: 'Stock volume (V1)', c2: 'Final concentration (C2)', v2: 'Final volume (V2)' };
  return (
    <>
      <p className="tool-intro">Fill any three, leave one empty. Use the same units for both concentrations and both volumes.</p>
      <div className="row">
        <Field label="C1 (stock)" id="c1" type="number" inputMode="decimal" value={c1} onChange={e => setC1(e.target.value)} placeholder="?" />
        <Field label="V1 (stock)" id="v1" type="number" inputMode="decimal" value={v1} onChange={e => setV1(e.target.value)} placeholder="?" />
      </div>
      <div className="row">
        <Field label="C2 (final)" id="c2" type="number" inputMode="decimal" value={c2} onChange={e => setC2(e.target.value)} placeholder="?" />
        <Field label="V2 (final)" id="v2" type="number" inputMode="decimal" value={v2} onChange={e => setV2(e.target.value)} placeholder="?" />
      </div>
      {solved !== null && Number.isFinite(solved) ? (
        <div className="answer">
          <small>{names[missing[0]]}</small>
          <b>{smartNum(solved)}</b>
          {Number.isFinite(V1) && Number.isFinite(V2) && V2 > V1 && <span>Take {smartNum(V1)} of stock + {smartNum(V2 - V1)} of diluent</span>}
          {Number.isFinite(V1) && Number.isFinite(V2) && V2 <= V1 && <span>Final volume must be larger than stock volume</span>}
        </div>
      ) : (
        <div className="answer muted"><small>Leave exactly one box empty</small><b>C1 × V1 = C2 × V2</b></div>
      )}
    </>
  );
}

const NA_FACTORS = [
  { id: 'ds', label: 'dsDNA', f: 50, ideal: 1.8 },
  { id: 'ss', label: 'ssDNA', f: 33, ideal: 1.8 },
  { id: 'rna', label: 'RNA', f: 40, ideal: 2.0 },
  { id: 'oligo', label: 'Oligo', f: 33, ideal: 1.8 }
];
function NucleicAcid() {
  const [type, setType] = useState('ds');
  const [a260, setA260] = useState('0.75'); const [a280, setA280] = useState('0.41'); const [a230, setA230] = useState('');
  const [df, setDf] = useState('1');
  const t = NA_FACTORS.find(x => x.id === type);
  const conc = numOr(a260) * t.f * numOr(df, 1);
  const r1 = numOr(a280) ? numOr(a260) / numOr(a280) : NaN;
  const r2 = numOr(a230) ? numOr(a260) / numOr(a230) : NaN;
  const purity = !Number.isFinite(r1) ? null : Math.abs(r1 - t.ideal) <= 0.1 ? ['Pure', '#7fdcae'] : r1 < t.ideal ? ['Possible protein or phenol contamination', '#ffc27a'] : ['Possible RNA contamination or degraded sample', '#ffc27a'];
  return (
    <>
      <div className="seg four">{NA_FACTORS.map(x => <button key={x.id} className={type === x.id ? 'on' : ''} onClick={() => setType(x.id)}>{x.label}</button>)}</div>
      <div className="row">
        <Field label="A260" id="a260" type="number" inputMode="decimal" value={a260} onChange={e => setA260(e.target.value)} />
        <Field label="Dilution factor" id="df" type="number" inputMode="decimal" value={df} onChange={e => setDf(e.target.value)} />
      </div>
      <div className="row">
        <Field label="A280 (optional)" id="a280" type="number" inputMode="decimal" value={a280} onChange={e => setA280(e.target.value)} />
        <Field label="A230 (optional)" id="a230" type="number" inputMode="decimal" value={a230} onChange={e => setA230(e.target.value)} />
      </div>
      <div className="answer">
        <small>Concentration</small>
        <b>{smartNum(conc)} ng/µL</b>
        <span>{smartNum(conc)} µg/mL · factor {t.f}</span>
      </div>
      <StatGrid items={[
        { label: 'A260/A280', value: Number.isFinite(r1) ? r1.toFixed(2) : '–', color: purity?.[1] },
        { label: 'A260/A230', value: Number.isFinite(r2) ? r2.toFixed(2) : '–', color: Number.isFinite(r2) ? (r2 >= 1.8 ? '#7fdcae' : '#ffc27a') : undefined },
        { label: `Ideal 260/280`, value: `~${t.ideal}` }
      ]} />
      {purity && <Note icon={Microscope}>{purity[0]}. A260/A230 of about 2.0 to 2.2 means low salt or solvent carry-over.</Note>}
    </>
  );
}

const COMP = { A: 'T', T: 'A', G: 'C', C: 'G', N: 'N' };
const BASE_MW = { A: 313.21, T: 304.2, G: 329.21, C: 289.18 };
function Primer() {
  const [seq, setSeq] = useState('AGCTTGCAGGATCCATGGAC');
  const toast = useToast();
  const clean = seq.toUpperCase().replace(/[^ACGTN]/g, '');
  const invalid = seq.replace(/\s/g, '').length !== clean.length;
  const s = useMemo(() => {
    const n = clean.length;
    const count = b => (clean.match(new RegExp(b, 'g')) || []).length;
    const A = count('A'), T = count('T'), G = count('G'), C = count('C');
    const gc = n ? ((G + C) / n) * 100 : 0;
    const tm = !n ? 0 : n < 14 ? 2 * (A + T) + 4 * (G + C) : 64.9 + (41 * (G + C - 16.4)) / n;
    const mw = A * BASE_MW.A + T * BASE_MW.T + G * BASE_MW.G + C * BASE_MW.C - 61.96;
    const rc = clean.split('').reverse().map(b => COMP[b]).join('');
    const clamp = /[GC]{1,2}$/.test(clean.slice(-2)) && !/[GC]{4,}$/.test(clean);
    return { n, gc, tm, mw, rc, clamp };
  }, [clean]);
  const copy = async txt => { try { await navigator.clipboard.writeText(txt); toast('Copied to clipboard', Copy); } catch { toast('Could not copy', Copy); } };
  const gcOk = s.gc >= 40 && s.gc <= 60, lenOk = s.n >= 18 && s.n <= 25, tmOk = s.tm >= 52 && s.tm <= 65;
  return (
    <>
      <div className="field">
        <label htmlFor="seq">Primer sequence (5′ → 3′)</label>
        <textarea id="seq" className="input mono-input" rows={3} value={seq} onChange={e => setSeq(e.target.value)} spellCheck="false" autoCapitalize="characters" />
        {invalid && <small className="field-hint warn">Only A, C, G, T and N are counted</small>}
      </div>
      <StatGrid items={[
        { label: 'Length', value: `${s.n} nt`, color: s.n ? (lenOk ? '#7fdcae' : '#ffc27a') : undefined },
        { label: 'GC content', value: `${s.gc.toFixed(1)}%`, color: s.n ? (gcOk ? '#7fdcae' : '#ffc27a') : undefined },
        { label: 'Tm (basic)', value: `${s.tm.toFixed(1)} °C`, color: s.n ? (tmOk ? '#7fdcae' : '#ffc27a') : undefined },
        { label: 'MW (kDa)', value: s.n ? (s.mw / 1000).toFixed(2) : '–' }
      ]} />
      <div className="field">
        <label>Reverse complement</label>
        <button className="copy-box mono-input" onClick={() => copy(s.rc)}>{s.rc || '–'}<Copy size={14} /></button>
      </div>
      <div className="checklist compact">
        <div className={lenOk ? 'ok' : ''}><i />Length 18 to 25 nt</div>
        <div className={gcOk ? 'ok' : ''}><i />GC content 40 to 60%</div>
        <div className={tmOk ? 'ok' : ''}><i />Tm between 52 and 65 °C</div>
        <div className={s.clamp ? 'ok' : ''}><i />GC clamp at the 3′ end (1 to 2 G/C)</div>
      </div>
      <Note>Basic Tm formula. For final designs, check with a nearest-neighbour tool such as Primer-BLAST.</Note>
    </>
  );
}

function Centrifuge() {
  const [r, setR] = useState('8.5');
  const [rpm, setRpm] = useState('12000');
  const [g, setG] = useState('');
  const rad = numOr(r);
  const outG = 1.118e-5 * rad * numOr(rpm) ** 2;
  const outRpm = rad ? Math.sqrt(numOr(g) / (1.118e-5 * rad)) : 0;
  return (
    <>
      <Field label="Rotor radius (cm)" id="rad" type="number" inputMode="decimal" value={r} onChange={e => setR(e.target.value)} hint="Printed on the rotor or in the centrifuge manual" />
      <div className="row">
        <Field label="RPM" id="rpm" type="number" inputMode="decimal" value={rpm} onChange={e => setRpm(e.target.value)} />
        <div className="answer slim"><small>Equals</small><b>{rpm ? `${Math.round(outG).toLocaleString('en-IN')} × g` : '–'}</b></div>
      </div>
      <div className="row">
        <Field label="RCF (× g)" id="rcf" type="number" inputMode="decimal" value={g} onChange={e => setG(e.target.value)} placeholder="e.g. 5000" />
        <div className="answer slim"><small>Set to</small><b>{g ? `${Math.round(outRpm).toLocaleString('en-IN')} RPM` : '–'}</b></div>
      </div>
      <Note>RCF = 1.118 × 10⁻⁵ × radius (cm) × RPM²</Note>
    </>
  );
}

const TABS = [
  { id: 'mol', label: 'Molarity', icon: FlaskConical, C: Molarity },
  { id: 'dil', label: 'Dilution', icon: TestTubes, C: Dilution },
  { id: 'na', label: 'DNA / RNA', icon: Dna, C: NucleicAcid },
  { id: 'primer', label: 'Primer', icon: Dna, C: Primer },
  { id: 'rcf', label: 'RPM ↔ g', icon: Gauge, C: Centrifuge },
  { id: 'cells', label: 'Cell count', icon: Grid3x3, C: CellCount },
  { id: 'od', label: 'OD600', icon: Waves, C: OD600 },
  { id: 'pcr', label: 'PCR mix', icon: Calculator, C: MasterMix },
  { id: 'buf', label: 'Buffers', icon: Beaker, C: Buffers },
  { id: 'pct', label: '% & units', icon: PercentIcon, C: Percent }
];

export default function Lab() {
  const [tab, setTab] = useState('mol');
  const T = TABS.find(t => t.id === tab);
  return (
    <>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      <T.C key={tab} />
    </>
  );
}
