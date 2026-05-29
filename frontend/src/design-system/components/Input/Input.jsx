import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  { label, placeholder, value, onChange, onKeyDown, type = 'text', icon, className = '', ...rest },
  ref,
) {
  return (
    <div className={['flex flex-col gap-1', className].join(' ')}>
      {label && (
        <label className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-meta)]">
          {label}
        </label>
      )}
      <div
        className="flex items-center gap-2 border-2 border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 py-2"
        style={{ boxShadow: '3px 3px 0px var(--color-border)' }}
      >
        {icon && <span className="text-[var(--color-text-meta)] flex-shrink-0">{icon}</span>}
        <input
          ref={ref}
          type={type}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className={[
            'flex-1 bg-transparent outline-none text-sm font-body text-[var(--color-text-primary)]',
            'placeholder:text-[var(--color-text-meta)] placeholder:font-mono placeholder:text-xs placeholder:uppercase',
          ].join(' ')}
          {...rest}
        />
      </div>
    </div>
  );
});
