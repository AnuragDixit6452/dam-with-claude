import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, AlertCircle } from 'lucide-react';
import { Button } from '../../design-system/index.js';

const ACCEPTED = {
  'image/jpeg': [], 'image/png': [], 'image/gif': [], 'image/webp': [],
  'application/pdf': [],
  'video/mp4': [], 'video/quicktime': [], 'video/webm': [],
};

export function DropZone({ onFiles }) {
  const onDrop = useCallback((accepted) => {
    accepted.forEach((file) => onFiles(file));
  }, [onFiles]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: 100 * 1024 * 1024,
    multiple: true,
  });

  return (
    <div
      {...getRootProps()}
      className={[
        'relative flex flex-col items-center justify-center min-h-64 cursor-pointer',
        'transition-all duration-150',
        isDragReject ? 'bg-[rgba(255,23,68,0.05)]' : isDragActive ? 'bg-[rgba(0,212,255,0.05)]' : '',
      ].join(' ')}
      style={{
        border: isDragActive
          ? '4px solid #00D4FF'
          : isDragReject
          ? '4px solid #FF1744'
          : '2px dashed var(--color-border)',
      }}
    >
      <input {...getInputProps()} />

      {/* Marching ants on drag-active */}
      {isDragActive && !isDragReject && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <rect
            x="2" y="2"
            width="calc(100% - 4px)" height="calc(100% - 4px)"
            fill="none"
            stroke="#00D4FF"
            strokeWidth="2"
            strokeDasharray="10 6"
            style={{ animation: 'march 0.4s linear infinite' }}
          />
        </svg>
      )}

      <AnimatePresence mode="wait">
        {isDragReject ? (
          <motion.div
            key="reject"
            className="flex flex-col items-center gap-3 text-red pointer-events-none"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <AlertCircle size={48} />
            <p className="font-display font-black text-xl uppercase tracking-tight">File Not Supported</p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-meta)]">
              // jpg · png · pdf · mp4 · max 100mb
            </p>
          </motion.div>
        ) : isDragActive ? (
          <motion.div
            key="active"
            className="flex flex-col items-center gap-3 pointer-events-none"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 0.8, ease: 'easeInOut' }}
            >
              <Upload size={56} className="text-cyan" />
            </motion.div>
            <p className="font-display font-black text-3xl uppercase tracking-tight text-cyan animate-pulse-neon">
              Release to Upload
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            className="flex flex-col items-center gap-4 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="p-5 border-4 border-[var(--color-border)] bg-[var(--color-bg-secondary)]"
              style={{ boxShadow: '6px 6px 0px var(--color-border)' }}
            >
              <Upload size={40} />
            </div>
            <div className="text-center">
              <p className="font-display font-black text-2xl uppercase tracking-tight">Drop Files Here</p>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-meta)] mt-1">
                // jpg · png · gif · webp · pdf · mp4 · mov · webm · max 100mb
              </p>
            </div>
            <Button variant="secondary" size="sm" className="pointer-events-auto">
              Browse Files
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
