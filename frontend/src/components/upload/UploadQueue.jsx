import { AnimatePresence, motion } from 'framer-motion';
import { UploadProgress } from './UploadProgress.jsx';

export function UploadQueue({ uploadList, onDismiss }) {
  if (!uploadList.length) return null;

  return (
    <div className="space-y-2">
      <p className="font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)]">
        Uploads ({uploadList.length})
      </p>
      <AnimatePresence>
        {uploadList.map((upload) => (
          <motion.div
            key={upload.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <UploadProgress upload={upload} onDismiss={() => onDismiss(upload.id)} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
