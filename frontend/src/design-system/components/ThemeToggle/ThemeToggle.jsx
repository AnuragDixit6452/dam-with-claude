import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext.jsx';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={[
        'w-10 h-10 flex items-center justify-center',
        'border-2 border-[var(--color-border)] bg-[var(--color-bg-card)]',
        'hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform duration-75',
      ].join(' ')}
      style={{ boxShadow: 'var(--shadow-button)' }}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      {theme === 'dark' ? (
        <Sun size={16} className="text-cyan" />
      ) : (
        <Moon size={16} />
      )}
    </button>
  );
}
