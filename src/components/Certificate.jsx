import { useEffect, useRef, useState } from 'react';
import { Award, Download, Printer, Share2 } from 'lucide-react';
import { CERTIFICATE as C } from '../data/science';
import { useToast } from './Toast';
import { PERSON } from '../data/content';
import { celebration, fillAge } from '../lib/utils';
import { isIOS, printNode } from '../lib/print';
import { Reveal, Section, SectionHead } from './ui';

const CW = 2000, CH = 1414; // A4 landscape ratio

async function draw(canvas) {
  try {
    await Promise.all([
      document.fonts.load('600 80px "Cormorant Garamond"'),
      document.fonts.load('italic 600 80px "Cormorant Garamond"'),
      document.fonts.load('120px "Great Vibes"'),
      document.fonts.load('700 30px Manrope'),
      document.fonts.load('700 40px Caveat')
    ]);
  } catch { /* fall back to system fonts */ }
  const cel = celebration(PERSON.birthDate);
  const x = canvas.getContext('2d');
  canvas.width = CW; canvas.height = CH;

  // Paper
  const g = x.createLinearGradient(0, 0, CW, CH);
  g.addColorStop(0, '#fffaf3'); g.addColorStop(1, '#fbeee4');
  x.fillStyle = g; x.fillRect(0, 0, CW, CH);

  // Faint DNA watermark
  x.save(); x.globalAlpha = 0.07; x.strokeStyle = '#b5476a'; x.lineWidth = 6;
  for (const ph of [0, Math.PI]) {
    x.beginPath();
    for (let t = 0; t <= CW; t += 8) { const y = CH / 2 + Math.sin(t / 110 + ph) * 210; t ? x.lineTo(t, y) : x.moveTo(t, y); }
    x.stroke();
  }
  for (let t = 0; t <= CW; t += 46) {
    x.beginPath(); x.moveTo(t, CH / 2 + Math.sin(t / 110) * 210); x.lineTo(t, CH / 2 + Math.sin(t / 110 + Math.PI) * 210); x.stroke();
  }
  x.restore();

  // Borders
  x.strokeStyle = '#c99a5b'; x.lineWidth = 10; x.strokeRect(50, 50, CW - 100, CH - 100);
  x.strokeStyle = '#b5476a'; x.lineWidth = 2.5; x.strokeRect(78, 78, CW - 156, CH - 156);
  // Corner ornaments
  x.fillStyle = '#c99a5b';
  for (const [cx, cy] of [[78, 78], [CW - 78, 78], [78, CH - 78], [CW - 78, CH - 78]]) {
    x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4); x.fillRect(-14, -14, 28, 28); x.restore();
  }

  const center = (txt, y, font, color) => { x.font = font; x.fillStyle = color; x.textAlign = 'center'; x.fillText(txt, CW / 2, y); };
  x.letterSpacing = '12px';
  center('CERTIFICATE', 230, '700 34px Manrope, sans-serif', '#b5476a');
  x.letterSpacing = '0px';
  center(C.heading, 330, '600 92px "Cormorant Garamond", Georgia, serif', '#3a1220');
  // Ornamental line
  x.strokeStyle = '#c99a5b'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(CW / 2 - 320, 385); x.lineTo(CW / 2 - 30, 385); x.moveTo(CW / 2 + 30, 385); x.lineTo(CW / 2 + 320, 385); x.stroke();
  x.save(); x.translate(CW / 2, 385); x.rotate(Math.PI / 4); x.fillRect(-9, -9, 18, 18); x.restore();

  center(C.presented, 480, 'italic 500 44px "Cormorant Garamond", Georgia, serif', '#6d4452');
  center(C.name, 650, '150px "Great Vibes", cursive', '#b5476a');
  x.strokeStyle = 'rgba(181,71,106,.35)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(CW / 2 - 560, 700); x.lineTo(CW / 2 + 560, 700); x.stroke();
  x.letterSpacing = '8px';
  center(C.title.toUpperCase(), 770, '700 34px Manrope, sans-serif', '#c99a5b');
  x.letterSpacing = '0px';
  C.body.forEach((l, i) => center(l, 870 + i * 64, '500 44px "Cormorant Garamond", Georgia, serif', '#4a2633'));

  // Seal
  const sx = CW / 2, sy = 1150;
  x.fillStyle = '#b5476a';
  x.beginPath();
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, r = i % 2 ? 96 : 108; x.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
  x.closePath(); x.fill();
  x.strokeStyle = '#f6d7a8'; x.lineWidth = 3; x.beginPath(); x.arc(sx, sy, 78, 0, Math.PI * 2); x.stroke();
  center(String(cel.age), sy + 24, '800 66px Manrope, sans-serif', '#fff4f7');

  // Signature and date
  x.textAlign = 'center';
  x.font = '700 64px Caveat, cursive'; x.fillStyle = '#3a1220'; x.fillText(C.signed, 500, 1150);
  x.strokeStyle = '#6d4452'; x.lineWidth = 2; x.beginPath(); x.moveTo(300, 1175); x.lineTo(700, 1175); x.stroke();
  x.font = '600 26px Manrope, sans-serif'; x.fillStyle = '#6d4452'; x.fillText(C.signedRole, 500, 1215);
  x.font = '700 50px Caveat, cursive'; x.fillStyle = '#3a1220'; x.fillText(`01 January ${cel.year}`, CW - 500, 1150);
  x.beginPath(); x.moveTo(CW - 700, 1175); x.lineTo(CW - 300, 1175); x.stroke();
  x.font = '600 26px Manrope, sans-serif'; x.fillStyle = '#6d4452'; x.fillText('Date of issue', CW - 500, 1215);
  center(fillAge(C.issued, cel), 1300, '600 24px Manrope, sans-serif', '#8a6270');
}

export default function Certificate() {
  const canvas = useRef(null);
  const [url, setUrl] = useState('');
  const toast = useToast();

  useEffect(() => {
    let alive = true;
    draw(canvas.current).then(() => alive && setUrl(canvas.current.toDataURL('image/png')));
    return () => { alive = false; };
  }, []);

  const file = async () => {
    const blob = await new Promise(r => canvas.current.toBlob(r, 'image/png'));
    return new File([blob], 'Dr-Chetana-Aashrita-certificate.png', { type: 'image/png' });
  };
  const save = () => {
    const a = document.createElement('a');
    a.href = url; a.download = 'Dr-Chetana-Aashrita-certificate.png';
    document.body.appendChild(a); a.click(); a.remove();
    toast('Certificate saved', Award);
  };
  const share = async (fallback = true) => {
    try {
      const f = await file();
      if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: C.heading }); return; }
    } catch (e) { if (e?.name === 'AbortError') return; }
    if (fallback) save();
  };
  // On iPhone the share sheet has "Save Image" (to Photos), which is what people expect.
  const download = () => (isIOS() ? share() : save());
  const print = () => {
    const img = document.createElement('img');
    img.src = url; img.alt = C.heading;
    printNode(img, { landscape: true, css: '#print-root img{width:100%;height:auto;display:block}' });
  };

  return (
    <Section id="certificate">
      <SectionHead eyebrow="Officially certified" title="For the future *Dr. Chetana Aashrita*" sub="Frame it, print it, or set it as your wallpaper until the real degree arrives." />
      <canvas ref={canvas} hidden />
      <Reveal className="cert-frame">
        {url ? <img src={url} alt={`${C.heading}: presented to ${C.name}, ${C.title}`} /> : <div className="cert-loading">Printing your certificate…</div>}
      </Reveal>
      <div className="cert-actions">
        <button className="btn primary sm" onClick={download} disabled={!url}><Download size={16} />{typeof navigator !== 'undefined' && isIOS() ? 'Save' : 'Download'}</button>
        <button className="btn ghost sm" onClick={() => share()} disabled={!url}><Share2 size={16} />Share</button>
        <button className="btn ghost sm" onClick={print} disabled={!url}><Printer size={16} />Print</button>
      </div>
    </Section>
  );
}
