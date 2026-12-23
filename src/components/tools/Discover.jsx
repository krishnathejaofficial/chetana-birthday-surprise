import { useState } from 'react';
import { BookOpen, BookPlus, ExternalLink, Loader2, Search, UserPlus, Users } from 'lucide-react';
import { useLocalStorage } from '../../hooks';
import { uid } from '../../lib/utils';
import { useToast } from '../Toast';
import { Empty, Note, Tabs } from './shared';

const EPMC = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search';
const PLACES = [
  ['', 'Anywhere'], ['USA', 'USA'], ['United Kingdom', 'UK'], ['Germany', 'Germany'], ['Switzerland', 'Switzerland'],
  ['Netherlands', 'Netherlands'], ['Sweden', 'Sweden'], ['Canada', 'Canada'], ['Singapore', 'Singapore'], ['Australia', 'Australia']
];
const sinceYear = n => `${new Date().getFullYear() - n}-01-01`;

async function search(q, { place = '', years = 3, size = 40, core = false } = {}) {
  let query = `(${q}) AND FIRST_PDATE:[${sinceYear(years)} TO 2100-12-31]`;
  if (place) query += ` AND AFF:"${place}"`;
  const url = `${EPMC}?query=${encodeURIComponent(query)}&format=json&pageSize=${size}&resultType=${core ? 'core' : 'lite'}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error('network');
  const d = await r.json();
  return { total: d.hitCount || 0, results: d.resultList?.result || [] };
}

const cleanAff = a => a.replace(/\s*[\w.+-]+@[\w.-]+\.\w+\.?/g, '').replace(/\s+/g, ' ').trim().replace(/[.,;]$/, '');
const shortAff = a => {
  const parts = cleanAff(a).split(',').map(s => s.trim()).filter(Boolean);
  const inst = parts.find(p => /universit|institut|college|school|center|centre|hospital|laborator|embl|max planck|eth|epfl|karolinska|a\*star/i.test(p)) || parts[0] || '';
  return { inst, country: parts[parts.length - 1] || '' };
};

function Professors() {
  const [q, setQ] = useState('');
  const [place, setPlace] = useState('');
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState(null);
  const [outreach, setOutreach] = useLocalStorage('phdOutreach', []);
  const toast = useToast();

  const run = async () => {
    if (q.trim().length < 3) return toast('Type a research topic first', Search);
    setBusy(true);
    try {
      const { results } = await search(q.trim(), { place, years: 3, size: 60, core: true });
      const map = new Map();
      results.forEach(r => {
        const authors = r.authorList?.author || [];
        const last = authors[authors.length - 1];
        if (!last?.fullName || authors.length < 2) return;
        const affs = last.authorAffiliationDetailsList?.authorAffiliation || [];
        const affText = affs.map(a => a.affiliation).join(' ; ');
        if (place && !affText.toLowerCase().includes(place.toLowerCase())) return;
        const key = last.authorId?.value || last.fullName;
        const email = (affText.match(/[\w.+-]+@[\w.-]+\.\w+/) || [])[0]?.replace(/\.$/, '') || '';
        const { inst, country } = shortAff(affs[0]?.affiliation || '');
        const prev = map.get(key);
        const paper = { title: r.title?.replace(/<[^>]+>/g, '').replace(/\.$/, ''), year: r.pubYear, link: `https://europepmc.org/article/${r.source}/${r.id}` };
        if (prev) { prev.papers.push(paper); if (!prev.email && email) prev.email = email; }
        else map.set(key, { key, name: `${last.firstName || ''} ${last.lastName || last.fullName}`.trim(), inst, country, email, orcid: last.authorId?.type === 'ORCID' ? last.authorId.value : '', papers: [paper] });
      });
      const out = [...map.values()].sort((a, b) => b.papers.length - a.papers.length).slice(0, 25);
      setList(out);
      if (!out.length) toast('No labs found. Try a broader topic', Search);
    } catch { toast('Could not search right now. Check your connection', Search); }
    finally { setBusy(false); }
  };

  const add = p => {
    const arr = Array.isArray(outreach) ? outreach : [];
    if (arr.some(x => x.name === p.name)) return toast('Already in your outreach list', UserPlus);
    setOutreach([...arr, { id: uid(), name: p.name, uni: p.inst, email: p.email, topic: q.trim(), paper: p.papers[0]?.title || '', myWork: '', skills: '', intake: '', status: 'todo', sentOn: '', notes: p.country }]);
    toast('Added to Deadlines & professors → Professors', UserPlus);
  };

  return (
    <>
      <p className="tool-intro">Find labs actively publishing on your topic. The last author of a paper is usually the lab head (the PI).</p>
      <div className="search-box">
        <Search size={16} />
        <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && run()} placeholder="e.g. CRISPR T cell, plant stress, biofilm" />
        <button className="btn primary sm fit" onClick={run} disabled={busy}>{busy ? <Loader2 size={15} className="spin" /> : 'Find'}</button>
      </div>
      <div className="chips scroll-x">{PLACES.map(([v, l]) => <button key={l} className={`chip${place === v ? ' on' : ''}`} onClick={() => setPlace(v)}>{l}</button>)}</div>
      {list === null && <Empty icon={Users}>Search a topic to see who is leading the research, and where.</Empty>}
      {list?.length > 0 && <p className="hub-count">{list.length} lab heads from papers in the last 3 years</p>}
      {list?.map(p => (
        <div className="hub-card open" key={p.key}>
          <div className="hub-top static">
            <span className="hub-flag">{p.papers.length}</span>
            <div className="grow"><b>{p.name}</b><small>{p.inst}{p.country ? `, ${p.country}` : ''}</small></div>
          </div>
          <div className="hub-body">
            {p.papers.slice(0, 2).map(x => <a key={x.link} className="paper-link" href={x.link} target="_blank" rel="noreferrer">{x.title} <small>({x.year})</small></a>)}
            <div className="hub-actions">
              <button className="btn primary sm" onClick={() => add(p)}><UserPlus size={15} />Add to outreach</button>
              <a className="ext-link" href={`https://scholar.google.com/scholar?q=${encodeURIComponent(`author:"${p.name}" ${p.inst}`)}`} target="_blank" rel="noreferrer">Scholar<ExternalLink size={12} /></a>
              {p.orcid && <a className="ext-link" href={`https://orcid.org/${p.orcid}`} target="_blank" rel="noreferrer">ORCID<ExternalLink size={12} /></a>}
            </div>
          </div>
        </div>
      ))}
      <Note>From Europe PMC. Check the lab website to confirm they are recruiting before emailing.</Note>
    </>
  );
}

function Papers() {
  const [q, setQ] = useState('');
  const [years, setYears] = useState(2);
  const [oa, setOa] = useState(false);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const [papers, setPapers] = useLocalStorage('papers', []);
  const toast = useToast();
  const saved = new Set((Array.isArray(papers) ? papers : []).map(p => p.link));

  const run = async () => {
    if (q.trim().length < 3) return toast('Type a topic first', Search);
    setBusy(true);
    try { setRes(await search(oa ? `${q.trim()} AND OPEN_ACCESS:Y` : q.trim(), { years, size: 25 })); }
    catch { toast('Could not search right now. Check your connection', Search); }
    finally { setBusy(false); }
  };
  const save = r => {
    const link = `https://europepmc.org/article/${r.source}/${r.id}`;
    if (saved.has(link)) return;
    setPapers([{ id: uid(), title: r.title.replace(/<[^>]+>/g, ''), source: `${r.journalTitle || ''} ${r.pubYear || ''}`.trim(), link, tag: q.trim().slice(0, 24), status: 'to-read', notes: '', added: Date.now() }, ...(Array.isArray(papers) ? papers : [])]);
    toast('Saved to Research hub → reading list', BookPlus);
  };

  return (
    <>
      <div className="search-box">
        <Search size={16} />
        <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && run()} placeholder="Search papers (e.g. exosome drug delivery)" />
        <button className="btn primary sm fit" onClick={run} disabled={busy}>{busy ? <Loader2 size={15} className="spin" /> : 'Search'}</button>
      </div>
      <div className="chips">
        {[1, 2, 5].map(y => <button key={y} className={`chip${years === y ? ' on' : ''}`} onClick={() => setYears(y)}>Last {y} yr{y > 1 ? 's' : ''}</button>)}
        <button className={`chip${oa ? ' on' : ''}`} onClick={() => setOa(!oa)}>Free to read</button>
      </div>
      {res === null && <Empty icon={BookOpen}>Search 40+ million life-science papers.</Empty>}
      {res && <p className="hub-count">{res.total.toLocaleString('en-IN')} results · showing the top {res.results.length}</p>}
      {res?.results.map(r => {
        const link = `https://europepmc.org/article/${r.source}/${r.id}`;
        return (
          <div className="paper-res" key={r.id}>
            <a href={link} target="_blank" rel="noreferrer"><b>{r.title?.replace(/<[^>]+>/g, '')}</b></a>
            <small>{(r.authorString || '').split(',').slice(0, 3).join(',')}{(r.authorString || '').split(',').length > 3 ? ' et al.' : ''} · {r.journalTitle} {r.pubYear}{r.isOpenAccess === 'Y' ? ' · Free' : ''}</small>
            <button className={`btn ${saved.has(link) ? 'ghost' : 'primary'} sm fit`} onClick={() => save(r)} disabled={saved.has(link)}><BookPlus size={14} />{saved.has(link) ? 'Saved' : 'Save'}</button>
          </div>
        );
      })}
      <Note>Results from Europe PMC (includes PubMed). Saved papers appear in your Research hub reading list.</Note>
    </>
  );
}

const TABS = [
  { id: 'prof', label: 'Find professors', icon: Users },
  { id: 'papers', label: 'Find papers', icon: BookOpen }
];

export default function Discover() {
  const [tab, setTab] = useState('prof');
  return (
    <>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'prof' && <Professors />}
      {tab === 'papers' && <Papers />}
    </>
  );
}
