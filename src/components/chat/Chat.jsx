import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle, ArrowDown, Check, CheckCheck, ChevronLeft, Clock, Copy, CornerUpLeft, Image as ImageIcon, Info, Loader2,
  LogOut, Mic, MoreVertical, Pencil, Pin, PinOff, Search, Send, Star, StarOff, Trash2, X, Eraser, CalendarClock, Share2
} from 'lucide-react';
import { useChat } from './store';
import SignIn from './SignIn';
import { compressImage, loadMedia } from '../../lib/api';
import { useScrollLock } from '../../hooks';
import { vibrate } from '../../lib/utils';
import { useToast } from '../Toast';

/** Her chat id stays 'Aashu' so saved messages keep working; she is shown as Chetana. */
const nameOf = u => (u === 'Aashu' ? 'Chetana' : u);
const REACTIONS = ['❤️', '😂', '😮', '🥹', '🙏', '👍', '🔥', '🎉'];
const time = ts => new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const dayLabel = ts => {
  const d = new Date(ts), t = new Date();
  const y = new Date(); y.setDate(t.getDate() - 1);
  if (d.toDateString() === t.toDateString()) return 'Today';
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: d.getFullYear() === t.getFullYear() ? undefined : 'numeric' });
};
const lastSeen = ts => {
  if (!ts) return '';
  const d = Date.now() - ts;
  if (d < 25000) return 'online';
  if (d < 60000) return 'last seen just now';
  return `last seen ${dayLabel(ts).toLowerCase()} at ${time(ts)}`;
};
const URL_RE = /(https?:\/\/[^\s]+)/g;
const EMOJI_ONLY = /^(\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f|\s){1,12}$/u;

function Linkify({ text, hl }) {
  return String(text).split(URL_RE).map((part, i) => {
    if (i % 2) return <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a>;
    if (!hl) return part;
    const bits = part.split(new RegExp(`(${hl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'));
    return bits.map((b, j) => (j % 2 ? <mark key={`${i}-${j}`}>{b}</mark> : b));
  });
}

function Media({ m, onView }) {
  const [src, setSrc] = useState(m.localSrc || '');
  const [err, setErr] = useState(false);
  useEffect(() => {
    if (src || !m.media) return;
    let alive = true;
    loadMedia(m.media).then(u => alive && setSrc(u), () => alive && setErr(true));
    return () => { alive = false; };
  }, [m.media, src]);
  if (err) return <div className="cm-media err"><AlertCircle size={16} />Could not load</div>;
  if (!src) return <div className={`cm-media load ${m.type}`}><Loader2 className="spin" size={18} /></div>;
  if (m.type === 'audio') return <audio className="cm-audio" src={src} controls preload="metadata" />;
  return <img className="cm-img" src={src} alt="Photo" onClick={e => { e.stopPropagation(); onView(src); }} />;
}

function Ticks({ m, status }) {
  if (m.local === 'sending') return <Clock size={12} className="tk" />;
  if (m.local === 'failed') return <AlertCircle size={13} className="tk fail" />;
  if (m.sendAt && m.sendAt > Date.now()) return <CalendarClock size={12} className="tk" />;
  if (status.lastRead >= m.created) return <CheckCheck size={14} className="tk read" />;
  if (status.lastSeen >= m.created) return <CheckCheck size={14} className="tk" />;
  return <Check size={14} className="tk" />;
}

function Bubble({ m, mine, reply, status, me, hl, flash, onMenu, onReply, onReact, onView, onRetry, onJump }) {
  const press = useRef();
  const lastTap = useRef(0);
  const moved = useRef(false);
  const start = e => {
    moved.current = false;
    const x = e.clientX, y = e.clientY;
    press.current = { x, y, t: setTimeout(() => { if (!moved.current) { vibrate(15); onMenu(m); } }, 450) };
  };
  const move = e => { if (press.current && Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > 8) { moved.current = true; clearTimeout(press.current.t); } };
  const end = () => { if (press.current) clearTimeout(press.current.t); };
  const tap = () => {
    if (m.local === 'failed') return onRetry(m);
    const now = Date.now();
    if (now - lastTap.current < 300 && !m.deleted) { onReact(m, '❤️'); vibrate(10); }
    lastTap.current = now;
  };
  const reacts = Object.entries(m.reactions || {});
  const big = m.type === 'text' && !m.deleted && !reply && EMOJI_ONLY.test(m.text.trim());
  const scheduled = m.sendAt && m.sendAt > Date.now();

  return (
    <motion.div
      id={`m-${m.id}`}
      className={`cm-row${mine ? ' mine' : ''}${flash ? ' flash' : ''}`}
      layout="position"
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className={`cm-bubble${big ? ' big' : ''}${m.deleted ? ' del' : ''}${m.type !== 'text' ? ' media' : ''}${scheduled ? ' sched' : ''}`}
        drag={m.deleted ? false : 'x'}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0, right: 0.45 }}
        dragDirectionLock
        onDragEnd={(_, i) => { if (i.offset.x > 55) { vibrate(10); onReply(m); } }}
        onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
        onContextMenu={e => { e.preventDefault(); onMenu(m); }}
        onClick={tap}
      >
        {reply && (
          <button className="cm-quote" onClick={e => { e.stopPropagation(); onJump(reply.id); }}>
            <b>{reply.from === me ? 'You' : nameOf(reply.from)}</b>
            <span>{reply.deleted ? 'Deleted message' : reply.type === 'image' ? 'Photo' : reply.type === 'audio' ? 'Voice note' : reply.text}</span>
          </button>
        )}
        {m.deleted ? (
          <p className="cm-text"><Trash2 size={13} /> {mine ? 'You deleted this message' : 'This message was deleted'}</p>
        ) : (
          <>
            {m.type !== 'text' && <Media m={m} onView={onView} />}
            {m.text && <p className="cm-text"><Linkify text={m.text} hl={hl} /></p>}
          </>
        )}
        <span className="cm-meta">
          {m.starredBy?.includes(me) && <Star size={10} fill="currentColor" />}
          {m.editedAt > 0 && !m.deleted && <em>edited</em>}
          {scheduled ? `${dayLabel(m.sendAt)} ${time(m.sendAt)}` : time(m.created)}
          {mine && !m.deleted && <Ticks m={m} status={status} />}
        </span>
        {m.local === 'failed' && <span className="cm-fail">Not sent. Tap to retry</span>}
      </motion.div>
      {reacts.length > 0 && (
        <button className="cm-reacts" onClick={() => onMenu(m)}>
          {reacts.map(([u, e]) => <span key={u} title={nameOf(u)}>{e}</span>)}
          {reacts.length > 1 && <small>{reacts.length}</small>}
        </button>
      )}
    </motion.div>
  );
}

function Recorder({ onDone, onCancel }) {
  const [secs, setSecs] = useState(0);
  const rec = useRef(null);
  const chunks = useRef([]);
  const cancelled = useRef(false);
  useEffect(() => {
    let stream, timer;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => window.MediaRecorder?.isTypeSupported?.(t)) || '';
        const r = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
        r.ondataavailable = e => e.data.size && chunks.current.push(e.data);
        r.onstop = () => {
          stream.getTracks().forEach(t => t.stop());
          if (cancelled.current) return;
          const mime = (r.mimeType || type || 'audio/mp4').split(';')[0];
          onDone(new Blob(chunks.current, { type: mime }));
        };
        r.start(250);
        rec.current = r;
        timer = setInterval(() => setSecs(s => { if (s >= 299) r.stop(); return s + 1; }), 1000);
      } catch { onCancel('Microphone permission is needed for voice notes.'); }
    })();
    return () => { clearInterval(timer); if (rec.current?.state === 'recording') { cancelled.current = true; rec.current.stop(); } stream?.getTracks().forEach(t => t.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const stop = () => rec.current?.state === 'recording' && rec.current.stop();
  return (
    <div className="cm-rec">
      <button className="cm-ic" onClick={() => { cancelled.current = true; rec.current?.stop(); onCancel(); }} aria-label="Cancel"><Trash2 size={20} /></button>
      <span className="rec-dot" />
      <b>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</b>
      <span className="rec-wave">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 6) * 0.1}s` }} />)}</span>
      <button className="cm-send" onClick={stop} aria-label="Send voice note"><Send size={19} /></button>
    </div>
  );
}

function Sheet({ m, mine, me, status, pinned, onClose, actions }) {
  const [info, setInfo] = useState(false);
  const isText = m.type === 'text';
  return (
    <motion.div className="cm-sheet-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="cm-sheet" initial={{ y: 300 }} animate={{ y: 0 }} exit={{ y: 300 }} transition={{ type: 'spring', stiffness: 320, damping: 32 }} onClick={e => e.stopPropagation()}>
        {!m.deleted && (
          <div className="cm-emojis">
            {REACTIONS.map(e => (
              <button key={e} className={m.reactions?.[me] === e ? 'on' : ''} onClick={() => { actions.react(m, e); onClose(); }}>{e}</button>
            ))}
          </div>
        )}
        {info ? (
          <div className="cm-info">
            <p><b>Sent</b>{new Date(m.created).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
            {m.sendAt > 0 && <p><b>Scheduled for</b>{new Date(m.sendAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>}
            {m.editedAt > 0 && <p><b>Edited</b>{new Date(m.editedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>}
            {mine && <p><b>Status</b>{status.lastRead >= m.created ? 'Read' : status.lastSeen >= m.created ? 'Delivered' : 'Sent'}</p>}
            {Object.entries(m.reactions || {}).map(([u, e]) => <p key={u}><b>{u === me ? 'You' : nameOf(u)}</b>{e}</p>)}
          </div>
        ) : (
          <div className="cm-actions">
            {!m.deleted && <button onClick={() => { actions.reply(m); onClose(); }}><CornerUpLeft size={18} />Reply</button>}
            {!m.deleted && m.text && <button onClick={() => { actions.copy(m); onClose(); }}><Copy size={18} />Copy</button>}
            {!m.deleted && m.type === 'image' && <button onClick={() => { actions.share(m); onClose(); }}><Share2 size={18} />Save or share photo</button>}
            {mine && isText && !m.deleted && !m.local && <button onClick={() => { actions.edit(m); onClose(); }}><Pencil size={18} />Edit</button>}
            {!m.deleted && !m.local && <button onClick={() => { actions.star(m); onClose(); }}>{m.starredBy?.includes(me) ? <><StarOff size={18} />Unstar</> : <><Star size={18} />Star</>}</button>}
            {!m.deleted && !m.local && <button onClick={() => { actions.pin(pinned === m.id ? '' : m.id); onClose(); }}>{pinned === m.id ? <><PinOff size={18} />Unpin</> : <><Pin size={18} />Pin</>}</button>}
            {!m.local && <button onClick={() => setInfo(true)}><Info size={18} />Info</button>}
            {m.local === 'failed' && <button className="danger" onClick={() => { actions.discard(m); onClose(); }}><Trash2 size={18} />Discard</button>}
            {!m.local && <button className="danger" onClick={() => { actions.remove(m, 'me'); onClose(); }}><Trash2 size={18} />Delete for me</button>}
            {!m.local && mine && !m.deleted && <button className="danger" onClick={() => { actions.remove(m, 'all'); onClose(); }}><Trash2 size={18} />Delete for everyone</button>}
          </div>
        )}
        <button className="cm-cancel" onClick={onClose}>Close</button>
      </motion.div>
    </motion.div>
  );
}

function ChatRoom() {
  const c = useChat();
  const toast = useToast();
  const { me, other, list, msgs, status, pinned } = c;
  const scroller = useRef(null);
  const input = useRef(null);
  const file = useRef(null);
  const [text, setText] = useState('');
  const [reply, setReply] = useState(null);
  const [editing, setEditing] = useState(null);
  const [menu, setMenu] = useState(null);
  const [view, setView] = useState(null);
  const [search, setSearch] = useState(null); // null = closed
  const [starred, setStarred] = useState(false);
  const [more, setMore] = useState(false);
  const [rec, setRec] = useState(false);
  const [sched, setSched] = useState('');
  const [showSched, setShowSched] = useState(false);
  const [atBottom, setAtBottom] = useState(true);
  const [flash, setFlash] = useState('');
  const firstUnread = useRef(null);
  if (firstUnread.current === null && c.loaded) {
    firstUnread.current = list.find(m => m.from !== me && m.created > c.readMark)?.id || '';
  }

  const shown = useMemo(() => {
    if (starred) return list.filter(m => m.starredBy?.includes(me));
    if (search) { const q = search.toLowerCase(); return list.filter(m => !m.deleted && m.text?.toLowerCase().includes(q)); }
    return list;
  }, [list, starred, search, me]);

  const toBottom = (smooth = true) => { const el = scroller.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'instant' }); };
  useLayoutEffect(() => { toBottom(false); }, [c.loaded]);
  const count = list.length;
  useEffect(() => { if (atBottom) toBottom(); }, [count]); // eslint-disable-line react-hooks/exhaustive-deps
  const onScroll = () => { const el = scroller.current; setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 120); c.touch(); };

  const jump = id => {
    setSearch(null); setStarred(false);
    setTimeout(() => {
      document.getElementById(`m-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setFlash(id); setTimeout(() => setFlash(''), 1600);
    }, 60);
  };

  const grow = () => { const el = input.current; if (!el) return; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 128) + 'px'; };
  useEffect(grow, [text]);

  const submit = async () => {
    const t = text.trim();
    if (!t) return;
    if (editing) {
      const r = await c.edit(editing.id, t);
      if (r.ok) { setEditing(null); setText(''); }
      return;
    }
    const sendAt = sched ? new Date(sched).getTime() : 0;
    if (sendAt && sendAt < Date.now() + 60000) { toast('Pick a time at least a minute from now', CalendarClock); return; }
    c.send({ text: t, replyTo: reply?.id || '', sendAt });
    setText(''); setReply(null); setSched(''); setShowSched(false);
    c.typing(false);
    input.current?.focus();
    setTimeout(() => toBottom(), 50);
    if (sendAt) toast(`Scheduled for ${new Date(sendAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`, CalendarClock);
  };

  const pickPhoto = async e => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const blob = await compressImage(f);
      c.send({ type: 'image', text: text.trim(), file: blob, localSrc: URL.createObjectURL(blob), replyTo: reply?.id || '' });
      setText(''); setReply(null);
      setTimeout(() => toBottom(), 50);
    } catch { toast('Could not read that photo'); }
  };

  const actions = {
    reply: m => { setReply(m); setEditing(null); input.current?.focus(); },
    copy: m => { navigator.clipboard?.writeText(m.text).then(() => toast('Copied', Copy)); },
    edit: m => { setEditing(m); setReply(null); setText(m.text); setTimeout(() => input.current?.focus(), 50); },
    star: m => c.star(m.id),
    pin: id => c.pin(id),
    react: (m, e) => c.react(m.id, e),
    remove: (m, scope) => c.remove(m.id, scope),
    discard: m => c.discard(m.id),
    share: async m => {
      try {
        const url = m.localSrc || await loadMedia(m.media);
        const blob = await (await fetch(url)).blob();
        const f = new File([blob], `photo-${m.id.slice(0, 6)}.jpg`, { type: blob.type || 'image/jpeg' });
        if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] });
        else { const a = document.createElement('a'); a.href = url; a.download = f.name; a.click(); }
      } catch { /* cancelled */ }
    }
  };

  const pinMsg = pinned && msgs[pinned];
  const typing = status.typing;
  const presence = typing ? 'typing…' : lastSeen(status.lastSeen);
  const minSched = new Date(Date.now() + 2 * 60000 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  let lastDay = '';
  return (
    <div className="chat-room">
      <header className="cm-head">
        {search !== null ? (
          <div className="cm-search">
            <Search size={17} />
            <input autoFocus placeholder="Search messages" value={search} onChange={e => setSearch(e.target.value)} />
            <span>{search ? shown.length : ''}</span>
            <button className="cm-ic" onClick={() => setSearch(null)} aria-label="Close search"><X size={20} /></button>
          </div>
        ) : (
          <>
            <button className="cm-ic" onClick={() => (starred ? setStarred(false) : c.setOpen(false))} aria-label="Back"><ChevronLeft size={26} /></button>
            <div className={`cm-avatar ${other === 'Aashu' ? 'her' : ''}`}>{other === 'Aashu' ? <img src="/icons/icon-192.png" alt="" /> : 'K'}</div>
            <div className="cm-who">
              <b>{starred ? 'Starred messages' : nameOf(other)}</b>
              <span className={typing ? 'typing' : presence === 'online' ? 'on' : ''}>{starred ? `${shown.length} saved` : c.conn === 'offline' ? 'connecting…' : presence || 'tap and hold a message for options'}</span>
            </div>
            <button className="cm-ic" onClick={() => setSearch('')} aria-label="Search"><Search size={20} /></button>
            <button className="cm-ic" onClick={() => setMore(v => !v)} aria-label="More"><MoreVertical size={20} /></button>
            <AnimatePresence>
              {more && (
                <motion.div className="cm-more" initial={{ opacity: 0, scale: 0.9, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} onClick={() => setMore(false)}>
                  <button onClick={() => setStarred(true)}><Star size={16} />Starred messages</button>
                  <button onClick={() => { if (confirm('Clear this chat on your phone? The other person keeps their copy.')) c.clear(); }}><Eraser size={16} />Clear chat for me</button>
                  <button onClick={() => { if (confirm('Log out of the chat on this phone? Your messages stay saved.')) c.logout(); }}><LogOut size={16} />Log out on this phone</button>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </header>

      {pinMsg && !search && !starred && (
        <button className="cm-pin" onClick={() => jump(pinned)}>
          <Pin size={14} /><span><b>Pinned</b>{pinMsg.deleted ? 'Deleted message' : pinMsg.type === 'image' ? 'Photo' : pinMsg.type === 'audio' ? 'Voice note' : pinMsg.text}</span>
        </button>
      )}

      <div className="cm-scroll" ref={scroller} onScroll={onScroll}>
        {!c.loaded && list.length === 0 && <div className="cm-empty"><Loader2 className="spin" size={22} />Loading messages…</div>}
        {c.loaded && shown.length === 0 && (
          <div className="cm-empty">
            {search ? 'No messages match.' : starred ? 'Tap and hold a message, then Star, to save it here.' : <>Say hi! Everything here is saved in your private Google Sheet.<small>Tap and hold a message to react, reply, edit, star, pin or delete it. Swipe right to reply. Double tap to send a heart.</small></>}
          </div>
        )}
        {shown.map(m => {
          const d = dayLabel(m.sendAt && m.sendAt > Date.now() ? m.sendAt : m.created);
          const sep = d !== lastDay; lastDay = d;
          return (
            <div key={m.id}>
              {sep && <div className="cm-day"><span>{d}</span></div>}
              {!search && !starred && m.id === firstUnread.current && <div className="cm-unread"><span>Unread messages</span></div>}
              <Bubble
                m={m} mine={m.from === me} me={me} status={status} hl={search} flash={flash === m.id}
                reply={m.replyTo ? msgs[m.replyTo] : null}
                onMenu={setMenu} onReply={actions.reply} onReact={actions.react} onView={setView} onRetry={c.retry} onJump={jump}
              />
            </div>
          );
        })}
        {typing && !search && !starred && <div className="cm-row"><div className="cm-bubble typing-dots"><i /><i /><i /></div></div>}
      </div>

      <AnimatePresence>
        {!atBottom && (
          <motion.button className="cm-down" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} onClick={() => toBottom()} aria-label="Scroll to latest">
            <ArrowDown size={20} />{c.unread > 0 && <b>{c.unread}</b>}
          </motion.button>
        )}
      </AnimatePresence>

      {!starred && search === null && (
        <footer className="cm-foot">
          {(reply || editing) && (
            <div className="cm-ctx">
              {editing ? <Pencil size={15} /> : <CornerUpLeft size={15} />}
              <div><b>{editing ? 'Edit message' : `Replying to ${reply.from === me ? 'yourself' : nameOf(reply.from)}`}</b><span>{(editing || reply).type === 'image' ? 'Photo' : (editing || reply).type === 'audio' ? 'Voice note' : (editing || reply).text}</span></div>
              <button className="cm-ic" onClick={() => { setReply(null); if (editing) { setEditing(null); setText(''); } }} aria-label="Cancel"><X size={18} /></button>
            </div>
          )}
          {showSched && !editing && (
            <div className="cm-ctx sched">
              <CalendarClock size={15} />
              <div><b>Schedule this message</b><input type="datetime-local" className="input" value={sched} min={minSched} onChange={e => setSched(e.target.value)} /></div>
              <button className="cm-ic" onClick={() => { setSched(''); setShowSched(false); }} aria-label="Cancel schedule"><X size={18} /></button>
            </div>
          )}
          {rec ? (
            <Recorder
              onCancel={msg => { setRec(false); if (msg) toast(msg, Mic); }}
              onDone={blob => { setRec(false); c.send({ type: 'audio', file: blob, localSrc: URL.createObjectURL(blob), replyTo: reply?.id || '' }); setReply(null); setTimeout(() => toBottom(), 50); }}
            />
          ) : (
            <div className="cm-compose">
              {!editing && <button className="cm-ic" onClick={() => file.current?.click()} aria-label="Send a photo"><ImageIcon size={21} /></button>}
              {!editing && <button className={`cm-ic${showSched ? ' on' : ''}`} onClick={() => setShowSched(v => !v)} aria-label="Schedule"><CalendarClock size={21} /></button>}
              <textarea
                ref={input} rows={1} value={text} placeholder={editing ? 'Edit your message' : 'Message'}
                onChange={e => { setText(e.target.value); if (e.target.value) c.typing(true); }}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); submit(); } }}
              />
              {text.trim() || editing ? (
                <button className="cm-send" onClick={submit} aria-label={editing ? 'Save' : 'Send'}>{editing ? <Check size={20} /> : sched ? <CalendarClock size={19} /> : <Send size={19} />}</button>
              ) : (
                <button className="cm-send" onClick={() => setRec(true)} aria-label="Record a voice note"><Mic size={20} /></button>
              )}
            </div>
          )}
          <input ref={file} type="file" accept="image/*" hidden onChange={pickPhoto} />
        </footer>
      )}

      <AnimatePresence>
        {menu && <Sheet m={msgs[menu.id] || menu} mine={menu.from === me} me={me} status={status} pinned={pinned} onClose={() => setMenu(null)} actions={actions} />}
      </AnimatePresence>
      <AnimatePresence>
        {view && (
          <motion.div className="cm-viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setView(null)}>
            <img src={view} alt="Photo" />
            <button className="cm-ic" aria-label="Close"><X size={24} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Full-screen chat. Shows the unlock game first, then the conversation. */
export default function Chat() {
  const c = useChat();
  useScrollLock(c.open);
  useEffect(() => {
    if (!c.open) return;
    const onKey = e => { if (e.key === 'Escape') c.setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [c.open]); // eslint-disable-line react-hooks/exhaustive-deps

  return createPortal(
    <AnimatePresence>
      {c.open && (
        <motion.div className="chat" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 260, damping: 32 }}>
          {c.sess ? <ChatRoom /> : (
            <div className="chat-lock">
              <button className="cm-ic close" onClick={() => c.setOpen(false)} aria-label="Close"><X size={24} /></button>
              <SignIn onUnlock={c.unlock} />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
