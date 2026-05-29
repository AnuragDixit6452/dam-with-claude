import { AnimatePresence, motion } from 'framer-motion';
import { AssetRow } from './AssetRow.jsx';
import { Skeleton } from '../../design-system/index.js';
import { EmptyGallery, NoResults } from './EmptyStates.jsx';
import { Button } from '../../design-system/index.js';

export function AssetList({ assets, loading, hasSearch, onAssetClick, onAssetDelete, hasNextPage, onLoadMore }) {
  if (loading && !assets.length) {
    return (
      <div className="border-2 border-[var(--color-border)]" style={{ boxShadow: 'var(--shadow-card)' }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full border-0 border-b-2" />
        ))}
      </div>
    );
  }

  if (!loading && !assets.length) {
    return hasSearch ? <NoResults /> : <EmptyGallery />;
  }

  return (
    <div>
      {/* Header row */}
      <div className="flex items-center gap-4 px-4 py-2 border-2 border-[var(--color-border)] border-b-0 bg-[var(--color-bg-secondary)]">
        <div className="w-12 flex-shrink-0" />
        <span className="flex-1 font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)]">Name</span>
        <span className="hidden sm:block w-16 text-right font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)]">Size</span>
        <span className="hidden sm:block w-20 text-right font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)]">Uploaded</span>
        <div className="w-20" />
      </div>

      <div className="border-2 border-[var(--color-border)]" style={{ boxShadow: 'var(--shadow-card)' }}>
        <AnimatePresence>
          {assets.map((asset, i) => (
            <motion.div
              key={asset.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.15, delay: i * 0.02 }}
            >
              <AssetRow asset={asset} onClick={onAssetClick} onDelete={onAssetDelete} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {hasNextPage && (
        <div className="flex justify-center mt-6">
          <Button variant="secondary" onClick={onLoadMore} disabled={loading}>
            {loading ? 'Loading...' : 'Load more'}
          </Button>
        </div>
      )}
    </div>
  );
}
