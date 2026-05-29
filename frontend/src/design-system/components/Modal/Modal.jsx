import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

/**
 * Why a flex-centering shell instead of top-50% / translate-50%:
 *
 * Framer Motion owns the `transform` CSS property on every motion.div.
 * When we write `initial={{ scale: 0.95, y: 24 }}`, FM generates a single
 * `transform: translateX(0) translateY(24px) scale(0.95)` string as an
 * inline style. That inline style wins over Tailwind's `-translate-x-1/2`
 * utility class, so the centering offset disappears and the panel drifts
 * to wherever `top: 50%; left: 50%` places it — lower-right of viewport.
 *
 * The fix: use a `fixed inset-0` flex container to handle centering (no
 * transforms involved), and let Framer Motion animate only scale + y on the
 * inner panel without fighting any positioning logic.
 */
export function Modal({ isOpen, onClose, title, children, wide = false }) {
  const content = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ── Backdrop ──────────────────────────────────────────── */}
          <motion.div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            style={{ zIndex: 200 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* ── Centering shell ───────────────────────────────────────
               `pointer-events: none` so clicks on the empty area fall
               through to the backdrop's onClose handler above.          */}
          <div
            className="fixed inset-0 flex items-center justify-center p-4"
            style={{ zIndex: 201, pointerEvents: 'none' }}
          >
            {/* ── Panel ─────────────────────────────────────────────
                 `pointer-events: auto` re-enables interaction on the
                 panel itself. FM only drives scale + y here — no
                 positional transforms, so centering is never disturbed. */}
            <motion.div
              className={[
                'w-full flex flex-col overflow-hidden',
                'bg-[var(--color-bg-card)] border-2 border-[var(--color-border)]',
                wide ? 'max-w-4xl' : 'max-w-lg',
              ].join(' ')}
              style={{
                pointerEvents: 'auto',
                maxHeight: '90vh',
                boxShadow: 'var(--shadow-card-lg)',
              }}
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1,    y: 0  }}
              exit={{    opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Header */}
              {title && (
                <div className="flex-shrink-0 flex items-center justify-between px-6 py-4 border-b-2 border-[var(--color-border)]">
                  <h2 className="font-display font-bold uppercase tracking-tight text-lg text-[var(--color-text-primary)]">
                    {title}
                  </h2>
                  <button
                    onClick={onClose}
                    className="p-1.5 border-2 border-[var(--color-border)] hover:bg-[var(--color-bg-secondary)] transition-colors text-[var(--color-text-primary)]"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              <div className="flex-1 overflow-y-auto">{children}</div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );

  return createPortal(content, document.body);
}
