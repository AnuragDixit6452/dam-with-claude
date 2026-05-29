/**
 * Neo-POP file-type badge. Each type has a distinct neon color with a
 * matching thick border and offset shadow — visually unmistakable at glance.
 */
const TYPE_CONFIG = {
  IMAGE: { label: 'IMG', bg: '#00D4FF', text: '#000000', border: '#000000' },
  PDF:   { label: 'PDF', bg: '#CCFF00', text: '#000000', border: '#000000' },
  VIDEO: { label: 'VID', bg: '#FF00E5', text: '#000000', border: '#000000' },
};

export function FileTypeBadge({ fileType, className = '' }) {
  const cfg = TYPE_CONFIG[fileType] ?? TYPE_CONFIG.IMAGE;
  return (
    <span
      className={[
        'inline-flex items-center px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest',
        'border-2',
        className,
      ].join(' ')}
      style={{
        backgroundColor: cfg.bg,
        color: cfg.text,
        borderColor: cfg.border,
        boxShadow: `2px 2px 0px ${cfg.border}`,
      }}
    >
      {cfg.label}
    </span>
  );
}

/** Generic badge for tags, status labels etc. */
export function Badge({ children, color = 'var(--color-cyan)', className = '' }) {
  return (
    <span
      className={[
        'inline-flex items-center px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest',
        'border-2 border-[var(--color-border)]',
        className,
      ].join(' ')}
      style={{ backgroundColor: color, color: '#000' }}
    >
      {children}
    </span>
  );
}
