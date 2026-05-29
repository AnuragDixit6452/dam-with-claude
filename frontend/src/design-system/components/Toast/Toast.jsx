import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, AlertCircle, X } from 'lucide-react';
import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ type = 'success', title, message, duration = 5000 }) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);
    return id;
  }, []);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, remove }}>
      {children}

      {/* Toast container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 w-80">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className={[
                'relative border-2 border-[var(--color-border)] bg-[var(--color-bg-card)] p-4',
                'flex items-start gap-3',
              ].join(' ')}
              style={{
                boxShadow:
                  t.type === 'error'
                    ? '4px 4px 0px #FF1744'
                    : '4px 4px 0px #00C853',
              }}
            >
              {t.type === 'error' ? (
                <AlertCircle size={18} className="text-red flex-shrink-0 mt-0.5" />
              ) : (
                <CheckCircle size={18} className="text-neon flex-shrink-0 mt-0.5" />
              )}

              <div className="flex-1 min-w-0">
                <p className="font-display font-bold uppercase text-xs tracking-widest">
                  {t.title}
                </p>
                {t.message && (
                  <p className="font-mono text-[10px] text-[var(--color-text-meta)] mt-0.5 truncate">
                    {t.message}
                  </p>
                )}
              </div>

              <button onClick={() => remove(t.id)} className="flex-shrink-0 opacity-50 hover:opacity-100">
                <X size={14} />
              </button>

              {/* Auto-dismiss progress bar */}
              <motion.div
                className="absolute bottom-0 left-0 h-0.5"
                style={{ backgroundColor: t.type === 'error' ? '#FF1744' : '#00C853' }}
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 5, ease: 'linear' }}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
