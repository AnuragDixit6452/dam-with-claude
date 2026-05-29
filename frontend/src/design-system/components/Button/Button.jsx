import { motion } from 'framer-motion';

/**
 * Neo-POP Button — the tactile core of the design system.
 * Shadow shifts on hover (lift) and active (press) to feel physical.
 *
 * Variants: primary | secondary | danger | ghost
 */
const VARIANTS = {
  primary: {
    base: 'bg-cyan text-black border-[var(--color-border)]',
    shadow: '3px 3px 0px var(--color-border)',
    hoverShadow: '5px 5px 0px var(--color-border)',
    activeShadow: '1px 1px 0px var(--color-border)',
  },
  secondary: {
    base: 'bg-[var(--color-bg-card)] text-[var(--color-text-primary)] border-[var(--color-border)]',
    shadow: '3px 3px 0px var(--color-border)',
    hoverShadow: '5px 5px 0px var(--color-border)',
    activeShadow: '1px 1px 0px var(--color-border)',
  },
  danger: {
    base: 'bg-red text-white border-[var(--color-border)]',
    shadow: '3px 3px 0px var(--color-border)',
    hoverShadow: '5px 5px 0px var(--color-border)',
    activeShadow: '1px 1px 0px var(--color-border)',
  },
  ghost: {
    base: 'bg-transparent text-[var(--color-text-primary)] border-[var(--color-border)]',
    shadow: 'none',
    hoverShadow: '3px 3px 0px var(--color-border)',
    activeShadow: '1px 1px 0px var(--color-border)',
  },
  lime: {
    base: 'bg-lime text-black border-[var(--color-border)]',
    shadow: '3px 3px 0px var(--color-border)',
    hoverShadow: '5px 5px 0px var(--color-border)',
    activeShadow: '1px 1px 0px var(--color-border)',
  },
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  onClick,
  type = 'button',
  icon,
}) {
  const v = VARIANTS[variant] ?? VARIANTS.primary;

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  }[size];

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={[
        'inline-flex items-center gap-2 font-display font-bold uppercase tracking-widest',
        'border-2 cursor-pointer select-none',
        'transition-[box-shadow,transform] duration-[80ms] ease-out',
        v.base,
        sizeClasses,
        disabled ? 'opacity-40 cursor-not-allowed' : '',
        className,
      ].join(' ')}
      style={{ boxShadow: v.shadow }}
      whileHover={
        disabled
          ? {}
          : {
              y: -2,
              x: -2,
              boxShadow: v.hoverShadow,
            }
      }
      whileTap={
        disabled
          ? {}
          : {
              y: 1,
              x: 1,
              boxShadow: v.activeShadow,
            }
      }
      transition={{ duration: 0.08 }}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </motion.button>
  );
}
