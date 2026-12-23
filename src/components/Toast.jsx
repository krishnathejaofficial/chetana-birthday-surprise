import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef();
  const show = useCallback((text, Icon = Sparkles) => {
    clearTimeout(timer.current);
    setToast({ text, Icon, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="toast"
            initial={{ y: -80, x: '-50%', opacity: 0 }}
            animate={{ y: 0, x: '-50%', opacity: 1 }}
            exit={{ y: -80, x: '-50%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            role="status"
          >
            <toast.Icon size={18} />
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </ToastCtx.Provider>
  );
}
