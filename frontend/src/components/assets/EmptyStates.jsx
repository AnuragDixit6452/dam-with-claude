import { Upload } from 'lucide-react';
import { Button } from '../../design-system/index.js';
import { useFilters } from '../../hooks/useFilters.js';

export function EmptyGallery({ onUpload }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-6">
      {/* Geometric SVG illustration */}
      <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
        <rect x="10" y="10" width="45" height="45" stroke="var(--color-border)" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="65" y="10" width="45" height="45" stroke="var(--color-border)" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="10" y="65" width="45" height="45" stroke="var(--color-border)" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="65" y="65" width="45" height="45" stroke="#00D4FF" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="75" y="75" width="25" height="25" fill="#00D4FF" opacity="0.15" />
        <line x1="60" y1="0" x2="60" y2="120" stroke="var(--color-border)" strokeWidth="1" opacity="0.2" />
        <line x1="0" y1="60" x2="120" y2="60" stroke="var(--color-border)" strokeWidth="1" opacity="0.2" />
      </svg>

      <div className="text-center">
        <h2 className="font-display font-black text-3xl uppercase tracking-tight">No Assets Yet.</h2>
        <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--color-text-meta)] mt-2">
          // drag files here or click upload
        </p>
      </div>

      {onUpload && (
        <Button variant="primary" icon={<Upload size={14} />} onClick={onUpload}>
          Upload Your First Asset →
        </Button>
      )}
    </div>
  );
}

export function NoResults() {
  const { filters, clearAll } = useFilters();
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-6">
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
        <circle cx="35" cy="35" r="25" stroke="var(--color-border)" strokeWidth="2" />
        <line x1="54" y1="54" x2="72" y2="72" stroke="#FF1744" strokeWidth="4" strokeLinecap="square" />
        <line x1="27" y1="35" x2="43" y2="35" stroke="var(--color-border)" strokeWidth="2" />
      </svg>

      <div className="text-center">
        <h2 className="font-display font-black text-2xl uppercase tracking-tight">
          No Results{filters.search ? ` for "${filters.search}"` : ''}.
        </h2>
        <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--color-text-meta)] mt-2">
          // try different keywords or clear filters
        </p>
      </div>

      <Button variant="ghost" onClick={clearAll}>Clear All Filters</Button>
    </div>
  );
}
