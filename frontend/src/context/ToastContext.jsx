import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { Icon } from '../components/Icon.jsx';

const ToastContext = createContext(null);
const VISIBLE_FOR = 6000;

// showToast(message) shows a short confirmation in the corner of the screen.
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const showToast = useCallback((message) => {
    nextId.current += 1;
    const id = nextId.current;
    // The same message is never shown twice at once.
    setToasts((current) => [...current.filter((toast) => toast.message !== message), { id, message }]);
  }, []);
  const close = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext value={showToast}>
      {children}
      <div className="toasts" role="status">
        <AnimatePresence>
          {toasts.map((toast) => (
            <Toast key={toast.id} {...toast} onClose={close} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}

function Toast({ id, message, onClose }) {
  const [paused, setPaused] = useState(false);

  // Stays open while the student is pointing at it or has focused it.
  useEffect(() => {
    if (paused) return undefined;
    const timer = setTimeout(() => onClose(id), VISIBLE_FOR);
    return () => clearTimeout(timer);
  }, [id, paused, onClose]);

  return (
    <m.div
      layout
      className="toast"
      initial={{ opacity: 0, y: 32, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.16 } }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon name="check" />
      <p>{message}</p>
      <button type="button" className="icon-button" aria-label="Dismiss message" onClick={() => onClose(id)}>
        <Icon name="close" size={16} />
      </button>
    </m.div>
  );
}
