import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

export function UploadProgress({ upload, onDismiss }) {
  const { name, progress, status, error } = upload;
  const isSuccess = status === 'success';
  const isError = status === 'error';

  return (
    <div
      className="border-2 border-[var(--color-border)] bg-[var(--color-bg-card)] p-4"
      style={{
        boxShadow: isError
          ? '4px 4px 0px #FF1744'
          : isSuccess
          ? '4px 4px 0px #00C853'
          : '4px 4px 0px var(--color-border)',
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <p className="font-display font-bold uppercase text-xs tracking-widest truncate">{name}</p>
          {isError && error && (
            <p className="font-mono text-[10px] text-red mt-0.5 uppercase tracking-wider">
              // {error.code}: {error.message}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {isSuccess && <CheckCircle size={16} className="text-neon" />}
          {isError && <AlertCircle size={16} className="text-red" />}
          {(isSuccess || isError) && (
            <button onClick={onDismiss} className="text-[var(--color-text-meta)] hover:text-[var(--color-text-primary)]">
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      {!isError && (
        <div className="relative h-2 border-2 border-[var(--color-border)] bg-[var(--color-bg-secondary)]">
          <motion.div
            className="absolute inset-y-0 left-0"
            style={{ backgroundColor: isSuccess ? '#00C853' : '#00D4FF' }}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>
      )}

      {/* Percentage */}
      {!isSuccess && !isError && (
        <p className="font-mono text-[11px] text-right mt-1 text-cyan">{progress}%</p>
      )}
    </div>
  );
}
