import { useCallback, useEffect, useRef, useState } from 'react';

/** Ticking clock. */
export function useNow(interval = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

/** JSON localStorage state. Falls back to the raw string for older plain-text values. */
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return initial;
      try { return JSON.parse(raw); } catch { return raw; }
    } catch { return initial; }
  });
  const set = useCallback(v => {
    setValue(prev => {
      const next = typeof v === 'function' ? v(prev) : v;
      try {
        if (next === undefined || next === null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(next));
      } catch { /* storage full or blocked */ }
      return next;
    });
  }, [key]);
  return [value, set];
}

/** Locks page scroll while `locked` is true. */
export function useScrollLock(locked) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [locked]);
}

/** Tracks which section id is in the middle of the viewport. */
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(',');
  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

export function useLatest(value) {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}
