import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircleHeart } from 'lucide-react';
import { api, hasBackend, session, toBase64 } from '../../lib/api';
import { uid, vibrate } from '../../lib/utils';
import { useToast } from '../Toast';

const CACHE = 'chat.cache';
const KEEP = 3000;
const Ctx = createContext(null);
export const useChat = () => useContext(Ctx);

function loadCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE));
    if (c?.msgs) return c;
  } catch { /* empty */ }
  return { since: 0, version: 0, msgs: {} };
}

/**
 * Keeps the chat in sync with the Google Sheet. It polls quickly while the chat
 * is open and you are active, slowly when it is closed (for the unread badge),
 * and not at all when the page is hidden or you are logged out.
 */
export function ChatProvider({ children }) {
  const toast = useToast();
  const [sess, setSess] = useState(() => session.get());
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState(() => loadCache().msgs);
  const [status, setStatus] = useState({ lastRead: 0, lastSeen: 0, typing: false, myRead: 0 });
  const [pinned, setPinned] = useState('');
  const [conn, setConn] = useState('ok'); // ok | offline
  const [loaded, setLoaded] = useState(false);
  const loadedRef = useRef(false);
  const meta = useRef((({ since, version }) => ({ since, version }))(loadCache()));
  const msgsRef = useRef(msgs); msgsRef.current = msgs;
  const openRef = useRef(open); openRef.current = open;
  const sessRef = useRef(sess); sessRef.current = sess;
  const active = useRef(Date.now());
  const kick = useRef(() => {});
  const localRead = useRef(0);

  const me = sess?.user;
  const touch = useCallback(() => { active.current = Date.now(); }, []);

  // Save the cache (last few thousand messages) whenever messages change.
  useEffect(() => {
    if (!sess) return;
    const t = setTimeout(() => {
      const list = Object.values(msgs).filter(m => !m.local).sort((a, b) => a.created - b.created).slice(-KEEP);
      try { localStorage.setItem(CACHE, JSON.stringify({ ...meta.current, msgs: Object.fromEntries(list.map(m => [m.id, m])) })); } catch { /* full */ }
    }, 400);
    return () => clearTimeout(t);
  }, [msgs, sess]);

  const merge = useCallback(list => {
    if (!list?.length) return;
    setMsgs(prev => {
      const next = { ...prev };
      list.forEach(m => {
        const old = prev[m.id];
        next[m.id] = old?.localSrc ? { ...m, localSrc: old.localSrc } : m;
      });
      return next;
    });
  }, []);

  const sync = useCallback(async () => {
    const s = sessRef.current;
    if (!s || !hasBackend()) return;
    const all = Object.values(msgsRef.current);
    let read = 0;
    if (openRef.current && !document.hidden) {
      all.forEach(m => { if (m.from !== s.user && m.created > read) read = m.created; });
      localRead.current = Math.max(localRead.current, read);
    }
    try {
      const res = await api('sync', { since: meta.current.since, version: meta.current.version, read }, { auth: true });
      if (!res.ok) { if (res.error === 'auth') setSess(null); return; }
      setConn('ok');
      setStatus(res.status);
      setPinned(res.pinned || '');
      if (!res.same) {
        const fresh = (res.messages || []).filter(m => !msgsRef.current[m.id] && m.from !== s.user && !m.deleted);
        merge(res.messages);
        let max = meta.current.since;
        (res.messages || []).forEach(m => { if (m.updatedAt - 2000 > max) max = m.updatedAt - 2000; });
        meta.current = { since: max, version: res.version };
        if (fresh.length && loadedRef.current) {
          active.current = Date.now();
          vibrate([15, 40, 15]);
          if (!openRef.current) toast(`New message from ${res.other === 'Krishna' ? 'Krishna' : 'Chetana'}`, MessageCircleHeart);
        }
      }
      setLoaded(true); loadedRef.current = true;
    } catch {
      setConn('offline');
    }
  }, [merge, toast]);

  // Poll loop.
  useEffect(() => {
    if (!sess || !hasBackend()) return;
    let alive = true, timer;
    const loop = async () => {
      clearTimeout(timer);
      if (!alive) return;
      if (!document.hidden) await sync();
      if (!alive) return;
      const idle = Date.now() - active.current;
      const delay = !openRef.current ? 60000 : idle < 60000 ? 2500 : idle < 300000 ? 6000 : 15000;
      timer = setTimeout(loop, delay);
    };
    kick.current = () => { active.current = Date.now(); loop(); };
    loop();
    const vis = () => { if (!document.hidden) loop(); };
    document.addEventListener('visibilitychange', vis);
    return () => { alive = false; clearTimeout(timer); document.removeEventListener('visibilitychange', vis); };
  }, [sess, open, sync]);

  useEffect(() => {
    const onAuth = () => setSess(null);
    window.addEventListener('chat-auth', onAuth);
    return () => window.removeEventListener('chat-auth', onAuth);
  }, []);

  const call = useCallback(async (action, body) => {
    touch();
    const res = await api(action, body, { auth: true });
    if (res.ok && res.message) merge([res.message]);
    if (res.ok && 'pinned' in res) setPinned(res.pinned);
    if (!res.ok && res.error !== 'auth') toast(res.error || 'Something went wrong');
    return res;
  }, [merge, toast, touch]);

  const send = useCallback(async ({ text = '', type = 'text', replyTo = '', sendAt = 0, file = null, localSrc = '' }) => {
    const id = uid() + uid();
    const local = { id, created: sendAt || Date.now(), updatedAt: 0, from: me, text, type, media: '', replyTo, editedAt: 0, deleted: false, reactions: {}, starredBy: [], hiddenFor: [], sendAt, local: 'sending', localSrc };
    merge([local]);
    touch();
    try {
      let media = '';
      if (file) {
        const up = await api('upload', { data: await toBase64(file), mime: file.type }, { auth: true, timeout: 120000 });
        if (!up.ok) throw new Error(up.error);
        media = up.id;
      }
      const res = await api('send', { id, text, type, media, replyTo, sendAt }, { auth: true });
      if (!res.ok) throw new Error(res.error);
      merge([{ ...res.message, localSrc }]);
      kick.current();
    } catch (e) {
      merge([{ ...local, local: 'failed', file, error: String(e.message || e) }]);
    }
  }, [me, merge, touch]);

  const retry = useCallback(m => {
    setMsgs(prev => { const n = { ...prev }; delete n[m.id]; return n; });
    send({ text: m.text, type: m.type, replyTo: m.replyTo, sendAt: m.sendAt, file: m.file, localSrc: m.localSrc });
  }, [send]);

  const discard = useCallback(id => setMsgs(prev => { const n = { ...prev }; delete n[id]; return n; }), []);

  const typingAt = useRef(0);
  const typing = useCallback(on => {
    touch();
    const now = Date.now();
    if (on && now - typingAt.current < 4000) return;
    typingAt.current = on ? now : 0;
    api('typing', { on }, { auth: true }).catch(() => {});
  }, [touch]);

  const logout = useCallback(async () => {
    try { await api('logout', {}, { auth: true }); } catch { /* offline */ }
    session.clear();
    meta.current = { since: 0, version: 0 };
    setMsgs({}); setSess(null); setLoaded(false); loadedRef.current = false;
  }, []);

  const unlock = useCallback(s => {
    session.set(s);
    meta.current = { since: 0, version: 0 };
    localStorage.removeItem(CACHE);
    setMsgs({}); setLoaded(false); loadedRef.current = false; setSess(s);
  }, []);

  const list = useMemo(() => Object.values(msgs)
    .filter(m => !(m.hiddenFor || []).includes(me))
    .sort((a, b) => a.created - b.created), [msgs, me]);

  const readMark = Math.max(status.myRead || 0, localRead.current);
  const unread = list.filter(m => m.from !== me && !m.deleted && m.created > readMark && !(m.sendAt && m.sendAt > Date.now())).length;

  const value = {
    enabled: hasBackend(), sess, me, other: me === 'Krishna' ? 'Aashu' : 'Krishna', open, setOpen, list, msgs, status, pinned, conn, loaded, unread, readMark,
    unlock, logout, send, retry, discard, typing, touch, refresh: () => kick.current(),
    edit: (id, text) => call('edit', { id, text }),
    remove: (id, scope) => call('remove', { id, scope }),
    react: (id, emoji) => call('react', { id, emoji }),
    star: id => call('star', { id }),
    pin: id => call('pin', { id }),
    clear: async () => { const r = await call('clear', {}); if (r.ok) kick.current(); return r; }
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
