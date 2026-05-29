import { useState } from 'react';
import { FileText, Film, File } from 'lucide-react';
import { getFileExtension } from '../../utils/fileHelpers.js';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

const FORMAT_CONFIG = {
  PDF:   { icon: FileText, color: '#CCFF00', label: 'PDF Document'  },
  VIDEO: { icon: Film,     color: '#FF00E5', label: 'Video File'    },
};

function FormatPlaceholder({ asset, config }) {
  const { icon: Icon, color, label } = config ?? { icon: File, color: '#00D4FF', label: 'File' };
  const ext = getFileExtension(asset.filename);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-6 bg-[var(--color-bg-secondary)]">
      <div
        className="border-4 border-[var(--color-border)] p-8 flex flex-col items-center gap-4"
        style={{ boxShadow: `8px 8px 0px ${color}` }}
      >
        <Icon size={56} style={{ color }} strokeWidth={1.5} />
        <span
          className="font-mono text-5xl font-bold uppercase tracking-wider leading-none"
          style={{ color }}
        >
          {ext}
        </span>
      </div>
      <div className="text-center space-y-1">
        <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--color-text-meta)]">
          {label}
        </p>
        <p className="font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)] opacity-60">
          Download to view
        </p>
      </div>
    </div>
  );
}

export function AssetPreview({ asset }) {
  const [videoError, setVideoError] = useState(false);
  const src = `${API_URL.replace('/api', '')}${asset.publicUrl}`;

  if (asset.fileType === 'IMAGE') {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[var(--color-bg-secondary)] overflow-hidden">
        <img
          src={src}
          alt={asset.filename}
          className="max-w-full max-h-full object-contain"
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      </div>
    );
  }

  if (asset.fileType === 'VIDEO' && !videoError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black">
        <video
          src={src}
          controls
          className="max-w-full max-h-full"
          style={{ outline: '2px solid var(--color-border)' }}
          onError={() => setVideoError(true)}
        />
      </div>
    );
  }

  return (
    <FormatPlaceholder
      asset={asset}
      config={FORMAT_CONFIG[asset.fileType]}
    />
  );
}
