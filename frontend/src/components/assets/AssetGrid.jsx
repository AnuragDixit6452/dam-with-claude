import { motion } from 'framer-motion';
import { AssetCard } from './AssetCard.jsx';
import { AssetCardSkeleton } from '../../design-system/index.js';
import { EmptyGallery, NoResults } from './EmptyStates.jsx';
import { Button } from '../../design-system/index.js';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

export function AssetGrid({ assets, loading, hasSearch, totalCount, onAssetClick, onAssetDelete, hasNextPage, onLoadMore }) {
  if (loading && !assets.length) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, i) => <AssetCardSkeleton key={i} />)}
      </div>
    );
  }

  if (!loading && !assets.length) {
    return hasSearch ? <NoResults /> : <EmptyGallery />;
  }

  return (
    <div>
      <motion.div
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {assets.map((asset) => (
          <motion.div key={asset.id} variants={item}>
            <AssetCard asset={asset} onClick={onAssetClick} onDelete={onAssetDelete} />
          </motion.div>
        ))}
      </motion.div>

      {/* Load more */}
      {hasNextPage && (
        <div className="flex justify-center mt-8">
          <Button variant="secondary" onClick={onLoadMore} disabled={loading}>
            {loading ? 'Loading...' : `Load more`}
          </Button>
        </div>
      )}
    </div>
  );
}
