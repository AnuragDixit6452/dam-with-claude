import { Download, Eye, Trash2 } from 'lucide-react';
import { FileTypeBadge } from '../../design-system/index.js';
import { formatFileSize } from '../../utils/fileHelpers.js';
import { getRelativeTime } from '../../utils/dateHelpers.js';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export function AssetRow({ asset, onClick, onDelete }) {
  const fileUrl = `${API_URL.replace('/api', '')}${asset.publicUrl}`;

  return (
    <div
      className={[
        'flex items-center gap-4 px-4 py-3 border-b-2 border-[var(--color-border)]',
        'bg-[var(--color-bg-card)] hover:bg-[var(--color-bg-secondary)]',
        'transition-colors cursor-pointer group',
      ].join(' ')}
      onClick={() => onClick?.(asset)}
    >
      {/* Thumbnail / icon */}
      <div className="w-12 h-12 flex-shrink-0 border-2 border-[var(--color-border)] bg-[var(--color-bg-secondary)] overflow-hidden">
        {asset.fileType === 'IMAGE' ? (
          <img src={fileUrl} alt={asset.filename} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FileTypeBadge fileType={asset.fileType} />
          </div>
        )}
      </div>

      {/* Name */}
      <div className="flex-1 min-w-0">
        <p className="font-display font-bold text-sm uppercase tracking-tight truncate">
          {asset.filename}
        </p>
        <div className="flex items-center gap-3 mt-0.5">
          <FileTypeBadge fileType={asset.fileType} />
          {asset.tags?.slice(0, 2).map((t) => (
            <span key={t.id} className="font-mono text-[9px] uppercase tracking-wider text-[var(--color-text-meta)]">
              #{t.name}
            </span>
          ))}
        </div>
      </div>

      {/* Meta */}
      <div className="hidden sm:flex items-center gap-6 flex-shrink-0">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-meta)] w-16 text-right">
          {formatFileSize(asset.size)}
        </span>
        <span className="font-mono text-[11px] text-[var(--color-text-meta)] w-20 text-right">
          {getRelativeTime(asset.uploadedAt)}
        </span>
      </div>

      {/* Actions — visible on hover */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <IconBtn icon={Eye}      onClick={(e) => { e.stopPropagation(); onClick?.(asset); }} />
        <IconBtn
          icon={Download}
          onClick={(e) => { e.stopPropagation(); window.open(`${fileUrl}?download=true`, '_blank'); }}
        />
        <IconBtn icon={Trash2} danger onClick={(e) => { e.stopPropagation(); onDelete?.(asset); }} />
      </div>
    </div>
  );
}

function IconBtn({ icon: Icon, onClick, danger = false }) {
  return (
    <button
      onClick={onClick}
      className={[
        'p-1.5 border-2 border-[var(--color-border)]',
        danger ? 'hover:bg-red hover:border-red hover:text-white' : 'hover:bg-cyan hover:border-cyan hover:text-black',
        'transition-colors',
      ].join(' ')}
    >
      <Icon size={13} />
    </button>
  );
}
