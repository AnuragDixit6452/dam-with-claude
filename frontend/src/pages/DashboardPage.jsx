import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useMutation } from '@apollo/client';
import { useSearchParams } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell.jsx';
import { AssetGrid } from '../components/assets/AssetGrid.jsx';
import { AssetList } from '../components/assets/AssetList.jsx';
import { AssetDetail } from '../components/assets/AssetDetail.jsx';
import { FilterBar } from '../components/search/FilterBar.jsx';
import { ActiveFilters } from '../components/search/ActiveFilters.jsx';
import { ViewToggle } from '../components/assets/ViewToggle.jsx';
import { DropZone } from '../components/upload/DropZone.jsx';
import { UploadQueue } from '../components/upload/UploadQueue.jsx';
import { Modal } from '../design-system/index.js';
import { useAssets } from '../hooks/useAssets.js';
import { useUpload } from '../hooks/useUpload.js';
import { useFilters } from '../hooks/useFilters.js';
import { DELETE_ASSET } from '../graphql/mutations/assets.mutations.js';
import { GET_ASSETS } from '../graphql/queries/assets.queries.js';

export function DashboardPage() {
  const [view, setView] = useState('grid');
  const [selectedAssetId, setSelectedAssetId] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const { graphqlFilter, filters } = useFilters();
  const { assets, loading, pageInfo, loadMore, totalCount } = useAssets({
    filter: graphqlFilter,
    orderBy: filters.orderBy,
  });

  const { uploadList, uploadFile, dismissUpload } = useUpload();

  const [deleteAsset] = useMutation(DELETE_ASSET, {
    refetchQueries: [GET_ASSETS],
  });

  // Auto-open upload modal when ?upload=1 is in URL
  useEffect(() => {
    if (searchParams.get('upload') === '1') {
      setUploadModalOpen(true);
      setSearchParams((p) => { const n = new URLSearchParams(p); n.delete('upload'); return n; });
    }
  }, [searchParams, setSearchParams]);

  const selectedIndex = assets.findIndex((a) => a.id === selectedAssetId);

  const handleDelete = async (asset) => {
    await deleteAsset({ variables: { id: asset.id } });
    if (selectedAssetId === asset.id) setSelectedAssetId(null);
  };

  return (
    // Fade in from the dark — matches the landing page portal overlay colour
    // so the route swap is imperceptible: dark curtain → dashboard fades in.
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      style={{ height: '100vh', overflow: 'hidden' }}
    >
    <AppShell onUploadClick={() => setUploadModalOpen(true)}>
      <div className="p-5 space-y-4">

        {/* Upload queue — shown above grid when active */}
        {uploadList.length > 0 && (
          <UploadQueue uploadList={uploadList} onDismiss={dismissUpload} />
        )}

        {/* Toolbar row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterBar />
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-meta)] hidden sm:block">
              {totalCount} assets
            </span>
            <ViewToggle view={view} onChange={setView} />
          </div>
        </div>

        {/* Active filter chips */}
        <ActiveFilters />

        {/* Asset display */}
        {view === 'grid' ? (
          <AssetGrid
            assets={assets}
            loading={loading}
            hasSearch={!!filters.search || !!filters.fileTypes.length}
            totalCount={totalCount}
            onAssetClick={(a) => setSelectedAssetId(a.id)}
            onAssetDelete={handleDelete}
            hasNextPage={pageInfo.hasNextPage}
            onLoadMore={loadMore}
          />
        ) : (
          <AssetList
            assets={assets}
            loading={loading}
            hasSearch={!!filters.search || !!filters.fileTypes.length}
            onAssetClick={(a) => setSelectedAssetId(a.id)}
            onAssetDelete={handleDelete}
            hasNextPage={pageInfo.hasNextPage}
            onLoadMore={loadMore}
          />
        )}
      </div>

      {/* Asset detail panel */}
      <AssetDetail
        assetId={selectedAssetId}
        onClose={() => setSelectedAssetId(null)}
        onPrev={() => {
          if (selectedIndex > 0) setSelectedAssetId(assets[selectedIndex - 1].id);
        }}
        onNext={() => {
          if (selectedIndex < assets.length - 1) setSelectedAssetId(assets[selectedIndex + 1].id);
        }}
        position={
          selectedAssetId
            ? { current: selectedIndex + 1, total: assets.length }
            : null
        }
      />

      {/* Upload modal */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload Assets"
        wide
      >
        <div className="p-6 space-y-4">
          <DropZone onFiles={(file) => { uploadFile(file); }} />
          {uploadList.length > 0 && (
            <UploadQueue uploadList={uploadList} onDismiss={dismissUpload} />
          )}
        </div>
      </Modal>
    </AppShell>
    </motion.div>
  );
}
