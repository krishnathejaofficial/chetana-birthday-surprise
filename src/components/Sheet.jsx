import { useEffect } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { X } from 'lucide-react';
import { useScrollLock } from '../hooks';

export default function Sheet({ open, onClose, icon: Icon, color, title, subtitle, children }) {
  const drag = useDragControls();
  useScrollLock(open);
  useEffect(() => {
    if (!open) return;
    const k = e => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="sheet"
            role="dialog"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 34 }}
            drag="y"
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.8 }}
            onDragEnd={(_, info) => { if (info.offset.y > 110 || info.velocity.y > 600) onClose(); }}
          >
            <div className="sheet-head" onPointerDown={e => { if (!e.target.closest('button')) drag.start(e); }}>
              <div className="handle" />
              <div className="sheet-title">
                <div className="icon-box" style={{ color, background: color + '1f' }}><Icon size={20} /></div>
                <h3>{title}<small>{subtitle}</small></h3>
                <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
              </div>
            </div>
            <div className="sheet-body">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
