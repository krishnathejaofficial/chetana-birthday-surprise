import { useState } from 'react';
import { numOr, smartNum } from '../../lib/utils';
import { Field, Note, StatGrid } from './shared';

const sci = n => (Number.isFinite(n) && n > 0 ? (n >= 1e4 ? n.toExponential(2).replace('e+', ' × 10^') : smartNum(n)) : '–');

/* Hemocytometer cell counting */
export function CellCount() {
  const [live, setLive] = useState('');
  const [dead, setDead] = useState('');
  const [squares, setSquares] = useState('4');
  const [dil, setDil] = useState('2');
  const [vol, setVol] = useState('1');
  const [want, setWant] = useState('');
  const L = numOr(live), D = numOr(dead), sq = numOr(squares, 1) || 1, df = numOr(dil, 1) || 1;
  const perMl = (L / sq) * df * 1e4;
  const total = perMl * numOr(vol);
  const viab = L + D ? (L / (L + D)) * 100 : NaN;
  const seedMl = perMl ? numOr(want) / perMl : NaN;
  return (
    <>
      <div className="row">
        <Field label="Live cells counted" id="cc-l" type="number" value={live} onChange={e => setLive(e.target.value)} placeholder="e.g. 212" />
        <Field label="Dead (blue) cells" id="cc-d" type="number" value={dead} onChange={e => setDead(e.target.value)} placeholder="e.g. 14" />
      </div>
      <div className="row">
        <Field label="Large squares counted" id="cc-s" type="number" value={squares} onChange={e => setSquares(e.target.value)} />
        <Field label="Dilution factor" id="cc-df" type="number" value={dil} onChange={e => setDil(e.target.value)} hint="1:1 trypan blue = 2" />
      </div>
      <Field label="Total suspension volume (mL)" id="cc-v" type="number" value={vol} onChange={e => setVol(e.target.value)} />
      <StatGrid items={[
        { label: 'Live cells / mL', value: L ? sci(perMl) : '–' },
        { label: 'Total live cells', value: L ? sci(total) : '–' },
        { label: 'Viability', value: Number.isFinite(viab) ? `${viab.toFixed(1)}%` : '–', color: Number.isFinite(viab) ? (viab >= 90 ? '#7fdcae' : viab >= 75 ? '#ffc27a' : '#ff7b8f') : undefined }
      ]} />
      <Field label="Cells needed (to seed)" id="cc-w" type="number" value={want} onChange={e => setWant(e.target.value)} placeholder="e.g. 200000" />
      {want && Number.isFinite(seedMl) && <div className="answer"><small>Take</small><b>{seedMl >= 1 ? `${smartNum(seedMl)} mL` : `${smartNum(seedMl * 1000)} µL`}</b><span>of the suspension</span></div>}
      <Note>Cells/mL = (cells counted ÷ squares) × dilution × 10⁴ (each large square is 0.1 µL).</Note>
    </>
  );
}

/* OD600 → cells, and diluting to a target OD */
export function OD600() {
  const [org, setOrg] = useState('ecoli');
  const [od, setOd] = useState('');
  const [factor, setFactor] = useState('');
  const [target, setTarget] = useState('0.1');
  const [vf, setVf] = useState('10');
  const def = org === 'ecoli' ? 8e8 : 3e7;
  const f = numOr(factor, def) || def;
  const cells = numOr(od) * f;
  const v1 = numOr(od) ? (numOr(target) * numOr(vf)) / numOr(od) : NaN;
  return (
    <>
      <div className="seg">
        <button className={org === 'ecoli' ? 'on' : ''} onClick={() => setOrg('ecoli')}>E. coli</button>
        <button className={org === 'yeast' ? 'on' : ''} onClick={() => setOrg('yeast')}>Yeast</button>
      </div>
      <div className="row">
        <Field label="Measured OD600" id="od" type="number" inputMode="decimal" value={od} onChange={e => setOd(e.target.value)} placeholder="0.8" />
        <Field label="Cells/mL at OD 1" id="odf" type="number" value={factor} onChange={e => setFactor(e.target.value)} placeholder={def.toExponential(0)} />
      </div>
      <div className="answer"><small>Approximate density</small><b>{od ? `${sci(cells)} cells/mL` : '–'}</b></div>
      <div className="mini-head">Dilute to a target OD</div>
      <div className="row">
        <Field label="Target OD" id="odt" type="number" inputMode="decimal" value={target} onChange={e => setTarget(e.target.value)} />
        <Field label="Final volume (mL)" id="odv" type="number" value={vf} onChange={e => setVf(e.target.value)} />
      </div>
      {Number.isFinite(v1) && <div className="answer"><small>Add</small><b>{smartNum(v1)} mL culture</b><span>+ {smartNum(numOr(vf) - v1)} mL fresh medium</span></div>}
      <Note>The cells-per-OD factor depends on your spectrophotometer and strain; calibrate with a plate count for exact work.</Note>
    </>
  );
}

/* PCR master mix */
const PCR = [
  ['Buffer', 10, 1, 'X'],
  ['dNTPs', 10, 0.2, 'mM'],
  ['Forward primer', 10, 0.5, 'µM'],
  ['Reverse primer', 10, 0.5, 'µM'],
  ['Polymerase (U/µL)', 5, 0.025, 'U/µL']
];
export function MasterMix() {
  const [rv, setRv] = useState('25');
  const [n, setN] = useState('8');
  const [extra, setExtra] = useState('10');
  const [tmpl, setTmpl] = useState('1');
  const [mg, setMg] = useState(false);
  const R = numOr(rv), N = numOr(n), mult = N * (1 + numOr(extra) / 100);
  const rows = [...PCR, ...(mg ? [['MgCl₂', 25, 1.5, 'mM']] : [])].map(([name, stock, final, unit]) => [name, `${stock} → ${final} ${unit}`, (final / stock) * R]);
  const used = rows.reduce((s, r) => s + r[2], 0) + numOr(tmpl);
  const water = R - used;
  return (
    <>
      <div className="row">
        <Field label="Reaction volume (µL)" id="mm-v" type="number" value={rv} onChange={e => setRv(e.target.value)} />
        <Field label="Reactions" id="mm-n" type="number" value={n} onChange={e => setN(e.target.value)} />
      </div>
      <div className="row">
        <Field label="Extra (%)" id="mm-x" type="number" value={extra} onChange={e => setExtra(e.target.value)} hint="Covers pipetting loss" />
        <Field label="Template / reaction (µL)" id="mm-t" type="number" value={tmpl} onChange={e => setTmpl(e.target.value)} hint="Added separately" />
      </div>
      <button className={`check-row${mg ? ' done' : ''}`} onClick={() => setMg(!mg)}><span className="box">{mg && '✓'}</span><span>Add separate MgCl₂ (if your buffer has none)</span></button>
      <table className="mix-table">
        <thead><tr><th>Component</th><th>1 rxn</th><th>Mix ×{smartNum(mult)}</th></tr></thead>
        <tbody>
          {rows.map(([name, c, v]) => <tr key={name}><td>{name}<small>{c}</small></td><td>{smartNum(v)}</td><td>{smartNum(v * mult)}</td></tr>)}
          <tr className={water < 0 ? 'bad' : ''}><td>Nuclease-free water</td><td>{smartNum(water)}</td><td>{smartNum(water * mult)}</td></tr>
          <tr className="total"><td>Master mix / tube</td><td colSpan={2}>{smartNum(R - numOr(tmpl))} µL, then add {tmpl} µL template</td></tr>
        </tbody>
      </table>
      <Note>Defaults are typical; always follow your polymerase kit's recommended concentrations. Volumes in µL.</Note>
    </>
  );
}

/* Buffer and media recipes (per 1 L of the listed stock) */
const RECIPES = [
  { name: '10X PBS', note: 'Adjust pH to 7.4. Dilute 1:10 for 1X.', items: [['NaCl', 80, 'g'], ['KCl', 2, 'g'], ['Na₂HPO₄', 14.4, 'g'], ['KH₂PO₄', 2.4, 'g']] },
  { name: '50X TAE', note: 'Dilute 1:50 for 1X running buffer.', items: [['Tris base', 242, 'g'], ['Glacial acetic acid', 57.1, 'mL'], ['0.5 M EDTA (pH 8.0)', 100, 'mL']] },
  { name: '10X TBE', note: 'Dilute to 0.5X or 1X for gels.', items: [['Tris base', 108, 'g'], ['Boric acid', 55, 'g'], ['0.5 M EDTA (pH 8.0)', 40, 'mL']] },
  { name: '1 M Tris-HCl', note: 'Adjust pH with concentrated HCl at room temperature.', items: [['Tris base', 121.14, 'g']] },
  { name: '0.5 M EDTA (pH 8.0)', note: 'EDTA dissolves only near pH 8: add NaOH (~20 g pellets) while stirring.', items: [['EDTA disodium dihydrate', 186.1, 'g']] },
  { name: 'TE buffer (1X)', note: '10 mM Tris-HCl, 1 mM EDTA, pH 8.0.', items: [['1 M Tris-HCl (pH 8.0)', 10, 'mL'], ['0.5 M EDTA (pH 8.0)', 2, 'mL']] },
  { name: 'LB broth', note: 'Add 15 g/L agar for plates. Autoclave.', items: [['Tryptone', 10, 'g'], ['Yeast extract', 5, 'g'], ['NaCl', 10, 'g']] }
];
export function Buffers() {
  const [r, setR] = useState(0);
  const [vol, setVol] = useState('500');
  const rec = RECIPES[r], k = numOr(vol) / 1000;
  return (
    <>
      <div className="chips">{RECIPES.map((x, i) => <button key={x.name} className={`chip${r === i ? ' on' : ''}`} onClick={() => setR(i)}>{x.name}</button>)}</div>
      <Field label="Volume to make (mL)" id="buf-v" type="number" value={vol} onChange={e => setVol(e.target.value)} />
      <table className="mix-table">
        <thead><tr><th>{rec.name}</th><th>Amount</th></tr></thead>
        <tbody>
          {rec.items.map(([n, a, u]) => <tr key={n}><td>{n}</td><td>{smartNum(a * k)} {u}</td></tr>)}
          <tr className="total"><td colSpan={2}>Distilled water to {vol} mL</td></tr>
        </tbody>
      </table>
      <Note>{rec.note} Standard recipes; check your lab's SOP.</Note>
    </>
  );
}

/* Percent solutions and unit conversions */
export function Percent() {
  const [pct, setPct] = useState('2');
  const [vol, setVol] = useState('100');
  const [mw, setMw] = useState('');
  const [ng, setNg] = useState('');
  const [bp, setBp] = useState('');
  const amt = (numOr(pct) * numOr(vol)) / 100;
  const molar = numOr(mw) ? (numOr(pct) * 10) / numOr(mw) : NaN;
  const dnaMw = numOr(bp) * 617.96 + 36.04;
  const nM = numOr(bp) ? (numOr(ng) * 1e6) / dnaMw : NaN;
  return (
    <>
      <div className="row">
        <Field label="Percent (%)" id="p-p" type="number" inputMode="decimal" value={pct} onChange={e => setPct(e.target.value)} />
        <Field label="Volume (mL)" id="p-v" type="number" value={vol} onChange={e => setVol(e.target.value)} />
      </div>
      <StatGrid items={[{ label: 'w/v: grams', value: `${smartNum(amt)} g` }, { label: 'v/v: mL', value: `${smartNum(amt)} mL` }, { label: 'e.g. agarose gel', value: `${smartNum(amt)} g in ${vol} mL` }]} />
      <Field label="Molecular weight, to convert % w/v → molarity" id="p-mw" type="number" value={mw} onChange={e => setMw(e.target.value)} placeholder="g/mol" />
      {Number.isFinite(molar) && <div className="answer"><small>{pct}% w/v equals</small><b>{smartNum(molar)} M</b><span>{smartNum(molar * 1000)} mM</span></div>}
      <div className="mini-head">dsDNA: ng/µL → nM</div>
      <div className="row">
        <Field label="Concentration (ng/µL)" id="p-ng" type="number" value={ng} onChange={e => setNg(e.target.value)} />
        <Field label="Length (bp)" id="p-bp" type="number" value={bp} onChange={e => setBp(e.target.value)} />
      </div>
      {Number.isFinite(nM) && ng && <div className="answer"><small>Molar concentration</small><b>{smartNum(nM)} nM</b><span>Useful for ligation ratios and sequencing</span></div>}
      <Note>Handy equivalents: 1 mg/mL = 1 µg/µL = 1000 ng/µL · 1 µg/mL = 1 ng/µL · dsDNA MW = bp × 617.96 + 36.04 g/mol.</Note>
    </>
  );
}
