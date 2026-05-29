import { X } from 'lucide-react';
import { useFilters } from '../../hooks/useFilters.js';

export function ActiveFilters() {
  const { filters, setFilter, clearAll, hasActiveFilters } = useFilters();
  if (!hasActiveFilters) return null;

  const chips = [];
  if (filters.search)
    chips.push({ label: `"${filters.search}"`, clear: () => setFilter('search', '') });
  filters.fileTypes.forEach((t) =>
    chips.push({ label: t, clear: () => setFilter('fileTypes', filters.fileTypes.filter((x) => x !== t)) }),
  );
  filters.tags.forEach((t) =>
    chips.push({ label: `#${t}`, clear: () => setFilter('tags', filters.tags.filter((x) => x !== t)) }),
  );
  if (filters.uploadedAfter)
    chips.push({ label: `after ${filters.uploadedAfter}`, clear: () => setFilter('uploadedAfter', '') });
  if (filters.uploadedBefore)
    chips.push({ label: `before ${filters.uploadedBefore}`, clear: () => setFilter('uploadedBefore', '') });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)]">
        Active:
      </span>

      {chips.map((chip) => (
        <span
          key={chip.label}
          className="flex items-center gap-1 px-2 py-0.5 border-2 border-cyan bg-[rgba(0,212,255,0.1)] font-mono text-[10px] uppercase tracking-wider text-cyan"
        >
          {chip.label}
          <button onClick={chip.clear} className="hover:text-white">
            <X size={10} />
          </button>
        </span>
      ))}

      <button
        onClick={clearAll}
        className="font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)] hover:text-red underline underline-offset-2"
      >
        Clear all
      </button>
    </div>
  );
}
