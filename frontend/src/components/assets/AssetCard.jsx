import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Download, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { FileTypeBadge } from '../../design-system/index.js';
import { formatFileSize, getFileExtension } from '../../utils/fileHelpers.js';
import { getRelativeTime } from '../../utils/dateHelpers.js';

const TYPE_SHADOW = {
  IMAGE: '#00D4FF',
  PDF:   '#CCFF00',
  VIDEO: '#FF00E5',
};

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export function AssetCard({ asset, onClick, onDelete }) {
  const [hovered, setHovered] = useState(false);
  const shadow = TYPE_SHADOW[asset.fileType] ?? '#00D4FF';

  const thumbUrl = `${API_URL.replace('/api', '')}${asset.publicUrl}`;

  return (
    <motion.div
      className="relative border-4 border-[var(--color-border)] bg-[var(--color-bg-card)] overflow-hidden cursor-pointer"
      style={{ boxShadow: hovered ? `4px 4px 0px ${shadow}` : `8px 8px 0px ${shadow}` }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ y: -4, x: -2 }}
      transition={{ duration: 0.1, ease: 'easeOut' }}
      onClick={() => onClick?.(asset)}
    >
      {/* Thumbnail */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--color-bg-secondary)]">
        {asset.fileType === 'IMAGE' ? (
          <img
            src={thumbUrl}
            alt={asset.filename}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="font-mono text-3xl font-bold opacity-20 uppercase">
              {getFileExtension(asset.filename)}
            </span>
          </div>
        )}

        {/* Type badge — top-left */}
        <div className="absolute top-3 left-3">
          <FileTypeBadge fileType={asset.fileType} />
        </div>

        {/* Hover actions overlay */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              className="absolute inset-0 bg-black/75 flex items-center justify-center gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              <ActionBtn icon={Eye}      color="#00D4FF" onClick={(e) => { e.stopPropagation(); onClick?.(asset); }} />
              <ActionBtn
                icon={Download}
                color="#CCFF00"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(`${thumbUrl}?download=true`, '_blank');
                }}
              />
              <ActionBtn
                icon={Trash2}
                color="#FF1744"
                onClick={(e) => { e.stopPropagation(); onDelete?.(asset); }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Metadata footer */}
      <div className="p-3 border-t-2 border-[var(--color-border)]">
        <p className="font-display font-bold text-sm uppercase truncate tracking-tight leading-tight mb-1">
          {asset.filename}
        </p>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-meta)]">
            {formatFileSize(asset.size)}
          </span>
          <span className="font-mono text-[10px] text-[var(--color-text-meta)]">
            {getRelativeTime(asset.uploadedAt)}
          </span>
        </div>
        {asset.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {asset.tags.slice(0, 3).map((t) => (
              <span
                key={t.id}
                className="font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 border border-[var(--color-border)] text-[var(--color-text-meta)]"
              >
                {t.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function ActionBtn({ icon: Icon, color, onClick }) {
  return (
    <motion.button
      className="p-3 border-2 border-white"
      style={{ backgroundColor: color }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
    >
      <Icon size={16} className="text-black" />
    </motion.button>
  );
}
