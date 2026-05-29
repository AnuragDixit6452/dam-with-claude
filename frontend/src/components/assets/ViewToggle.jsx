import { LayoutGrid, List } from 'lucide-react';

export function ViewToggle({ view, onChange }) {
  return (
    <div className="flex border-2 border-[var(--color-border)]" style={{ boxShadow: 'var(--shadow-button)' }}>
      {[
        { value: 'grid', icon: LayoutGrid },
        { value: 'list', icon: List },
      ].map(({ value, icon: Icon }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className={[
            'p-2 transition-colors',
            view === value
              ? 'bg-cyan text-black'
              : 'bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)]',
          ].join(' ')}
        >
          <Icon size={15} />
        </button>
      ))}
    </div>
  );
}
