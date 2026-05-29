import { X } from 'lucide-react';

export function TagPill({ tag, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 border-2 border-[var(--color-border)] bg-[var(--color-bg-secondary)] font-mono text-[10px] uppercase tracking-wider">
      {tag.label ?? tag.name}
      {onRemove && (
        <button
          onClick={() => onRemove(tag)}
          className="hover:text-red transition-colors ml-0.5"
        >
          <X size={9} />
        </button>
      )}
    </span>
  );
}
