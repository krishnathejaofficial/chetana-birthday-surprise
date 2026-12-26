import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Loader2, LockKeyhole, MessageCircleHeart, UserRound } from 'lucide-react';
import { api, device, session } from '../../lib/api';
import { vibrate } from '../../lib/utils';

/** Name first, then the shared chat password. Works on any phone; each phone remembers the sign-in. */
export default function SignIn({ onUnlock }) {
  const [name, setName] = useState(() => localStorage.getItem('chat.name') || '');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [shake, setShake] = useState(0);

  const submit = async e => {
    e.preventDefault();
    if (busy) return;
    if (!name.trim()) { setMsg('Please type your name first.'); setShake(s => s + 1); return; }
    if (!pass) { setMsg('Please type the password.'); setShake(s => s + 1); return; }
    setBusy(true); setMsg('');
    try {
      const res = await api('enter', { name: name.trim(), password: pass, device: device() });
      if (!res.ok) { setMsg(res.message || res.error); setShake(s => s + 1); vibrate(30); return; }
      localStorage.setItem('chat.name', name.trim());
      session.set({ token: res.token, user: res.user });
      vibrate([20, 40, 20]);
      onUnlock({ token: res.token, user: res.user });
    } catch { setMsg('Could not reach the chat. Check your internet connection.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="lock-wrap center">
      <span className="signin-icon"><MessageCircleHeart size={30} /></span>
      <h3>Our little chat</h3>
      <p className="lock-sub">Type your name and the chat password to start chatting.</p>
      <motion.form key={shake} className="admin-form" onSubmit={submit} animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: 0.4 }}>
        <label className="signin-field">
          <UserRound size={18} />
          <input className="input" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} autoComplete="nickname" autoCapitalize="words" enterKeyHint="next" />
        </label>
        <label className="signin-field">
          <LockKeyhole size={18} />
          <input className="input" type={show ? 'text' : 'password'} placeholder="Password" value={pass} onChange={e => setPass(e.target.value)} autoComplete="current-password" autoCapitalize="none" enterKeyHint="go" />
          <button type="button" className="signin-eye" onClick={() => setShow(v => !v)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </label>
        <button className="btn primary block" disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : <MessageCircleHeart size={18} />}Start chatting</button>
      </motion.form>
      {msg && <p className="lock-msg">{msg}</p>}
      <p className="signin-note">You stay signed in on this phone. Use the ⋮ menu in the chat to log out.</p>
    </div>
  );
}
