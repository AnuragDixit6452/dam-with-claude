import { motion } from 'framer-motion';
import { useFilters } from '../../hooks/useFilters.js';

const FILE_TYPE_FILTERS = [
  { label: 'ALL',    value: null,    color: 'var(--color-border)' },
  { label: 'IMG',    value: 'IMAGE', color: '#00D4FF' },
  { label: 'PDF',    value: 'PDF',   color: '#CCFF00' },
  { label: 'VIDEO',  value: 'VIDEO', color: '#FF00E5' },
];

const SORT_OPTIONS = [
  { label: 'Newest',   value: 'UPLOADED_AT_DESC' },
  { label: 'Oldest',   value: 'UPLOADED_AT_ASC'  },
  { label: 'Largest',  value: 'SIZE_DESC'         },
  { label: 'Smallest', value: 'SIZE_ASC'          },
  { label: 'A → Z',    value: 'FILENAME_ASC'      },
];

export function FilterBar() {
  const { filters, setFilter } = useFilters();

  const activeType = filters.fileTypes[0] ?? null;

  const toggleType = (value) => {
    if (value === null) {
      setFilter('fileTypes', []);
    } else {
      setFilter('fileTypes', activeType === value ? [] : [value]);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* File type pills */}
      {FILE_TYPE_FILTERS.map(({ label, value, color }) => {
        const isActive = value === null ? !activeType : activeType === value;
        return (
          <motion.button
            key={label}
            onClick={() => toggleType(value)}
            className={[
              'px-3 py-1 font-mono text-[10px] uppercase tracking-widest font-bold',
              'border-2 border-[var(--color-border)] transition-all',
            ].join(' ')}
            style={
              isActive
                ? {
                    backgroundColor: value ? color : 'var(--color-text-primary)',
                    color: value ? '#000' : 'var(--color-bg-primary)',
                    boxShadow: `3px 3px 0px ${value ? color : 'var(--color-border)'}`,
                  }
                : { backgroundColor: 'transparent', color: 'var(--color-text-secondary)' }
            }
            whileTap={{ scale: 0.97 }}
          >
            {label}
          </motion.button>
        );
      })}

      <div className="w-px h-5 bg-[var(--color-border)] mx-1" />

      {/* Sort */}
      <select
        value={filters.orderBy}
        onChange={(e) => setFilter('orderBy', e.target.value)}
        className={[
          'px-2 py-1 font-mono text-[10px] uppercase tracking-widest bg-transparent',
          'border-2 border-[var(--color-border)] outline-none cursor-pointer',
          'text-[var(--color-text-secondary)]',
        ].join(' ')}
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
