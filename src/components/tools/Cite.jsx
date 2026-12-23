import { useState } from 'react';
import { BookMarked, Copy, Loader2, Search, Trash2 } from 'lucide-react';
import { useLocalStorage } from '../../hooks';
import { useToast } from '../Toast';
import { Empty, Note } from './shared';

const STYLES = [
  { id: 'apa', label: 'APA 7' },
  { id: 'vancouver', label: 'Vancouver' },
  { id: 'nature', label: 'Nature' },
  { id: 'harvard', label: 'Harvard' }
];

const cleanDoi = s => s.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');

function format(m, style) {
  const a = m.authors;
  const year = m.year || 'n.d.';
  const vol = m.volume ? `${m.volume}${m.issue ? `(${m.issue})` : ''}` : '';
  const pages = m.pages || '';
  if (style === 'apa') {
    const names = a.map(x => `${x.family}, ${x.given ? x.given.split(/[\s-]+/).map(g => g[0] + '.').join(' ') : ''}`.trim());
    const au = names.length > 20 ? [...names.slice(0, 19), '…', names[names.length - 1]].join(', ') : names.length > 1 ? names.slice(0, -1).join(', ') + ', & ' + names[names.length - 1] : names[0] || '';
    return `${au} (${year}). ${m.title}. ${m.journal}${vol ? `, ${vol}` : ''}${pages ? `, ${pages}` : ''}. https://doi.org/${m.doi}`;
  }
  if (style === 'vancouver') {
    const names = a.map(x => `${x.family} ${(x.given || '').split(/[\s-]+/).map(g => g[0]).join('')}`);
    const au = names.length > 6 ? names.slice(0, 6).join(', ') + ', et al' : names.join(', ');
    return `${au}. ${m.title}. ${m.journalShort || m.journal}. ${year}${m.volume ? `;${vol}` : ''}${pages ? `:${pages}` : ''}. doi:${m.doi}`;
  }
  if (style === 'nature') {
    const names = a.map(x => `${x.family}, ${(x.given || '').split(/[\s-]+/).map(g => g[0] + '.').join(' ')}`);
    const au = names.length > 5 ? names[0] + ' et al.' : names.length > 1 ? names.slice(0, -1).join(', ') + ' & ' + names[names.length - 1] : names[0] || '';
    return `${au} ${m.title}. ${m.journalShort || m.journal} ${m.volume || ''}${pages ? `, ${pages}` : ''} (${year}).`;
  }
  const names = a.map(x => `${x.family}, ${(x.given || '').split(/[\s-]+/).map(g => g[0] + '.').join('')}`);
  const au = names.length > 3 ? names[0] + ' et al.' : names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0] || '';
  return `${au} (${year}) '${m.title}', ${m.journal}${vol ? `, ${vol}` : ''}${pages ? `, pp. ${pages}` : ''}. doi:${m.doi}.`;
}

export default function Cite() {
  const [doi, setDoi] = useState('');
  const [style, setStyle] = useLocalStorage('citeStyle', 'apa');
  const [saved, setSaved] = useLocalStorage('citations', []);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const list = Array.isArray(saved) ? saved : [];

  const lookup = async () => {
    const d = cleanDoi(doi);
    if (!/^10\.\S+\/\S+/.test(d)) return toast('That doesn\'t look like a DOI (it starts with 10.)', BookMarked);
    setBusy(true);
    try {
      const r = await fetch(`https://api.crossref.org/works/${encodeURIComponent(d)}`);
      if (!r.ok) throw new Error('not found');
      const w = (await r.json()).message;
      const m = {
        doi: w.DOI, title: (w.title?.[0] || '').replace(/<[^>]+>/g, ''),
        journal: w['container-title']?.[0] || w.publisher || '', journalShort: w['short-container-title']?.[0] || '',
        year: (w.issued?.['date-parts']?.[0] || [])[0], volume: w.volume || '', issue: w.issue || '', pages: w.page || w['article-number'] || '',
        authors: (w.author || []).map(x => ({ family: x.family || x.name || '', given: x.given || '' }))
      };
      if (!list.some(x => x.doi === m.doi)) setSaved([m, ...list]);
      setDoi('');
      toast('Reference added', BookMarked);
    } catch {
      toast('Could not find that DOI. Check it and your connection', BookMarked);
    } finally { setBusy(false); }
  };

  const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Copied', Copy); } catch { toast('Could not copy', Copy); } };
  const all = list.map(m => format(m, style));

  return (
    <>
      <p className="tool-intro">Paste a DOI and get a formatted reference. Data comes from Crossref.</p>
      <div className="search-box">
        <Search size={16} />
        <input value={doi} onChange={e => setDoi(e.target.value)} onKeyDown={e => e.key === 'Enter' && lookup()} placeholder="10.1038/s41586-020-2649-2" />
        <button className="btn primary sm fit" onClick={lookup} disabled={busy}>{busy ? <Loader2 size={15} className="spin" /> : 'Cite'}</button>
      </div>
      <div className="seg four mt-sm">{STYLES.map(s => <button key={s.id} className={style === s.id ? 'on' : ''} onClick={() => setStyle(s.id)}>{s.label}</button>)}</div>
      <div className="mini-head">Your references ({list.length})</div>
      {!list.length && <Empty icon={BookMarked}>No references yet.</Empty>}
      {list.map((m, i) => (
        <div className="cite-item" key={m.doi}>
          <p>{style === 'vancouver' || style === 'nature' ? `${i + 1}. ` : ''}{all[i]}</p>
          <div className="row-mini">
            <button className="icon-btn" onClick={() => copy(all[i])} aria-label="Copy"><Copy size={15} /></button>
            <button className="icon-btn" onClick={() => setSaved(list.filter(x => x.doi !== m.doi))} aria-label="Remove"><Trash2 size={15} /></button>
          </div>
        </div>
      ))}
      {list.length > 1 && <button className="btn ghost block" onClick={() => copy(all.map((t, i) => (style === 'vancouver' || style === 'nature' ? `${i + 1}. ` : '') + t).join('\n\n'))}><Copy size={15} />Copy all</button>}
      <Note>Double-check italics and capitalisation against the journal's guide before submitting.</Note>
    </>
  );
}
