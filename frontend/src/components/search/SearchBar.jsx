import { Search, X } from 'lucide-react';
import { useFilters } from '../../hooks/useFilters.js';

export function SearchBar() {
  const { filters, setFilter } = useFilters();

  return (
    <div
      className="flex items-center gap-2 border-2 border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 py-2 focus-within:border-cyan transition-colors"
      style={{ boxShadow: 'var(--shadow-button)' }}
    >
      <Search size={15} className="text-[var(--color-text-meta)] flex-shrink-0" />

      <input
        type="text"
        value={filters.search}
        onChange={(e) => setFilter('search', e.target.value)}
        placeholder="SEARCH ASSETS..."
        className={[
          'flex-1 bg-transparent outline-none text-sm font-body',
          'text-[var(--color-text-primary)]',
          'placeholder:font-mono placeholder:text-[10px] placeholder:uppercase placeholder:tracking-widest',
          'placeholder:text-[var(--color-text-meta)]',
        ].join(' ')}
      />

      <kbd className="hidden sm:flex items-center gap-0.5 font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)] border border-[var(--color-border)] px-1.5 py-0.5">
        ⌘K
      </kbd>

      {filters.search && (
        <button
          onClick={() => setFilter('search', '')}
          className="text-[var(--color-text-meta)] hover:text-[var(--color-text-primary)]"
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}
