import { useRef, useState } from 'react';
import { DatabaseBackup, Download, HardDriveUpload, ShieldCheck } from 'lucide-react';
import { useToast } from '../Toast';
import { Note, StatGrid } from './shared';

const APP = 'aashu-birthday';
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function snapshot() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    data[k] = localStorage.getItem(k);
  }
  return data;
}

export default function Backup() {
  const toast = useToast();
  const file = useRef(null);
  const [last, setLast] = useState(() => localStorage.getItem('lastBackup'));
  const data = snapshot();
  const keys = Object.keys(data).filter(k => k !== 'lastBackup');
  const size = Math.round(new Blob([JSON.stringify(data)]).size / 1024);

  const backup = async () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const json = JSON.stringify({ app: APP, version: 1, created: new Date().toISOString(), data: snapshot() }, null, 1);
    const name = `aashu-backup-${stamp}.json`;
    const f = new File([json], name, { type: 'application/json' });
    try {
      if (isIOS() && navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f], title: 'Aashu backup' });
      } else {
        const url = URL.createObjectURL(f);
        const a = document.createElement('a');
        a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      }
      const now = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      localStorage.setItem('lastBackup', now); setLast(now);
      toast('Backup ready. Keep it in Files or iCloud Drive', ShieldCheck);
    } catch { /* share cancelled */ }
  };

  const restore = async e => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const parsed = JSON.parse(await f.text());
      if (parsed.app !== APP || typeof parsed.data !== 'object') throw new Error('bad');
      if (!confirm('Restore this backup? It replaces what is saved on this phone now.')) return;
      Object.entries(parsed.data).forEach(([k, v]) => localStorage.setItem(k, v));
      toast('Restored. Reloading…', HardDriveUpload);
      setTimeout(() => location.reload(), 900);
    } catch {
      toast('That file is not an Aashu backup', HardDriveUpload);
    }
  };

  return (
    <>
      <p className="tool-intro">Everything you add here (CV, SOP drafts, deadlines, notes, diary, trackers) is saved only in this browser. Make a backup now and then, so nothing is lost if you change phones or clear Safari.</p>
      <StatGrid items={[{ label: 'Saved items', value: keys.length }, { label: 'Size', value: `${size} KB` }, { label: 'Last backup', value: last || 'Never', color: last ? undefined : '#ffc27a' }]} />
      <button className="btn primary block" onClick={backup}><Download size={17} />Back up everything</button>
      <button className="btn ghost block mt-sm" onClick={() => file.current?.click()}><HardDriveUpload size={17} />Restore from a backup</button>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={restore} />
      <Note icon={DatabaseBackup}>On iPhone: tap Back up, then "Save to Files". To restore, tap Restore and pick the file from Files.</Note>
    </>
  );
}
