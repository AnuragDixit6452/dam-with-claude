import { motion } from 'framer-motion';
import { LayoutDashboard, Upload, Tag, HardDrive, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { GET_ASSETS } from '../../graphql/queries/assets.queries.js';
import { GET_TAGS } from '../../graphql/queries/tags.queries.js';
import { ThemeToggle } from '../../design-system/index.js';
import { formatFileSize } from '../../utils/fileHelpers.js';

const NAV = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Upload',    icon: Upload,          path: '/dashboard?upload=1' },
  { label: 'Tags',      icon: Tag,             path: '/dashboard?view=tags' },
];

export function Sidebar({ onClose, onUploadClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: assetsData } = useQuery(GET_ASSETS, { variables: { first: 1 } });
  const { data: tagsData } = useQuery(GET_TAGS);

  const totalCount = assetsData?.assets?.totalCount ?? 0;
  const tagCount   = tagsData?.tags?.length ?? 0;

  return (
    <aside className="w-60 flex-shrink-0 border-r-2 border-[var(--color-border)] bg-[var(--color-bg-primary)] flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-5 border-b-2 border-[var(--color-border)] flex items-center justify-between">
        <div>
          <p className="font-display font-black text-xl uppercase tracking-tight leading-none">DAM</p>
          <p className="font-mono text-[9px] uppercase tracking-widest text-cyan mt-0.5">Eccentric</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1">
            <X size={16} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {NAV.map(({ label, icon: Icon, path }) => {
          const isActive = path === '/dashboard' && !location.search
            ? location.pathname === '/dashboard'
            : false;

          return (
            <button
              key={label}
              onClick={() => {
                if (label === 'Upload') { onUploadClick?.(); return; }
                navigate(path);
                onClose?.();
              }}
              className={[
                'w-full flex items-center gap-3 px-3 py-2.5 text-sm font-display font-bold uppercase tracking-wide',
                'border-2 transition-all duration-75',
                isActive
                  ? 'border-[var(--color-border)] bg-cyan text-black'
                  : 'border-transparent hover:border-[var(--color-border)] hover:bg-[var(--color-bg-secondary)]',
              ].join(' ')}
              style={isActive ? { boxShadow: 'var(--shadow-button)' } : {}}
            >
              <Icon size={15} />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Stats */}
      <div className="mx-3 mb-3 border-2 border-[var(--color-border)] p-4" style={{ boxShadow: 'var(--shadow-card)' }}>
        <p className="font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)] mb-3">Storage</p>
        <div className="space-y-2">
          <StatRow icon={<HardDrive size={11} />} label="Assets" value={totalCount} />
          <StatRow icon={<Tag size={11} />}       label="Tags"   value={tagCount} />
        </div>
      </div>

      {/* Theme toggle */}
      <div className="px-3 pb-4 flex items-center gap-2">
        <ThemeToggle />
        <span className="font-mono text-[10px] text-[var(--color-text-meta)] uppercase tracking-widest">
          Theme
        </span>
      </div>
    </aside>
  );
}

function StatRow({ icon, label, value }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1.5 text-[var(--color-text-meta)]">
        {icon}
        <span className="font-mono text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <span className="font-mono text-[11px] font-bold text-cyan">{value}</span>
    </div>
  );
}
