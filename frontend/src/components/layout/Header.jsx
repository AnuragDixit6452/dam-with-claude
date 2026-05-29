import { Menu, Upload } from 'lucide-react';
import { SearchBar } from '../search/SearchBar.jsx';
import { Button } from '../../design-system/index.js';

export function Header({ onMenuClick, onUploadClick }) {
  return (
    <header className="flex-shrink-0 h-14 border-b-2 border-[var(--color-border)] flex items-center gap-4 px-4 bg-[var(--color-bg-primary)]">
      {/* Mobile menu trigger */}
      <button
        className="lg:hidden p-1.5 border-2 border-[var(--color-border)]"
        onClick={onMenuClick}
      >
        <Menu size={16} />
      </button>

      <div className="flex-1 max-w-xl">
        <SearchBar />
      </div>

      <Button
        variant="primary"
        size="sm"
        icon={<Upload size={13} />}
        onClick={onUploadClick}
      >
        Upload
      </Button>
    </header>
  );
}
