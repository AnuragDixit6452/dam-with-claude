import { motion } from 'framer-motion';

export function Card({ children, className = '', hover = true, onClick, style }) {
  return (
    <motion.div
      onClick={onClick}
      className={[
        'bg-[var(--color-bg-card)] border-2 border-[var(--color-border)]',
        onClick ? 'cursor-pointer' : '',
        className,
      ].join(' ')}
      style={{ boxShadow: 'var(--shadow-card)', ...style }}
      whileHover={
        hover
          ? { y: -3, x: -3, boxShadow: '7px 7px 0px var(--color-border)' }
          : {}
      }
      transition={{ duration: 0.1, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
