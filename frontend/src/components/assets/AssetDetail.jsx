import { AnimatePresence, motion } from 'framer-motion';
import { useQuery, useMutation } from '@apollo/client';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, Download, Trash2, X, Check, Edit3 } from 'lucide-react';
import { GET_ASSET } from '../../graphql/queries/assets.queries.js';
import { UPDATE_ASSET, DELETE_ASSET } from '../../graphql/mutations/assets.mutations.js';
import { GET_ASSETS } from '../../graphql/queries/assets.queries.js';
import { AssetPreview } from './AssetPreview.jsx';
import { FileTypeBadge } from '../../design-system/index.js';
import { TagInput } from '../tags/TagInput.jsx';
import { Button, Skeleton } from '../../design-system/index.js';
import { formatFileSize, formatDimensions, formatDuration } from '../../utils/fileHelpers.js';
import { formatUploadDate } from '../../utils/dateHelpers.js';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export function AssetDetail({ assetId, onClose, onPrev, onNext, position }) {
  const [editingDesc, setEditingDesc] = useState(false);
  const [descValue, setDescValue] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const { data, loading } = useQuery(GET_ASSET, {
    variables: { id: assetId },
    skip: !assetId,
    onCompleted: (d) => setDescValue(d?.asset?.description ?? ''),
  });

  const [updateAsset] = useMutation(UPDATE_ASSET, {
    refetchQueries: [GET_ASSETS],
  });

  const [deleteAsset] = useMutation(DELETE_ASSET, {
    refetchQueries: [GET_ASSETS],
    onCompleted: onClose,
  });

  const asset = data?.asset;

  const saveDesc = async () => {
    await updateAsset({ variables: { id: assetId, input: { description: descValue } } });
    setEditingDesc(false);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) { setDeleteConfirm(true); return; }
    await deleteAsset({ variables: { id: assetId } });
  };

  const fileUrl = asset ? `${API_URL.replace('/api', '')}${asset.publicUrl}` : '';

  return (
    <AnimatePresence>
      {assetId && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed inset-0 z-50 flex flex-col lg:flex-row bg-[var(--color-bg-primary)] lg:inset-4 border-2 border-[var(--color-border)] overflow-hidden"
            style={{ boxShadow: 'var(--shadow-card-lg)' }}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.18 }}
          >
            {/* Top bar */}
            <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3 border-b-2 border-[var(--color-border)] bg-[var(--color-bg-primary)]">
              <button
                onClick={onClose}
                className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-meta)] hover:text-[var(--color-text-primary)]"
              >
                <ArrowLeft size={14} /> Back
              </button>

              {position && (
                <div className="flex items-center gap-3">
                  <button onClick={onPrev} className="p-1.5 border-2 border-[var(--color-border)] hover:bg-cyan hover:text-black transition-colors">
                    <ArrowLeft size={13} />
                  </button>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-meta)]">
                    {position.current} of {position.total}
                  </span>
                  <button onClick={onNext} className="p-1.5 border-2 border-[var(--color-border)] hover:bg-cyan hover:text-black transition-colors">
                    <ArrowRight size={13} />
                  </button>
                </div>
              )}

              <button onClick={onClose} className="p-1.5 border-2 border-[var(--color-border)]">
                <X size={14} />
              </button>
            </div>

            {/* Preview — left 60% */}
            <div className="flex-1 mt-12 lg:mt-0 pt-12 lg:pt-12 min-h-0 border-b-2 lg:border-b-0 lg:border-r-2 border-[var(--color-border)]">
              {loading || !asset ? (
                <Skeleton className="w-full h-full border-0" />
              ) : (
                <AssetPreview asset={asset} />
              )}
            </div>

            {/* Metadata — right 40% */}
            <div className="w-full lg:w-80 xl:w-96 flex-shrink-0 flex flex-col overflow-y-auto mt-12">
              {loading || !asset ? (
                <div className="p-6 space-y-3">
                  {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-6 border-0" />)}
                </div>
              ) : (
                <>
                  {/* Filename + badge */}
                  <div className="px-5 py-4 border-b-2 border-[var(--color-border)]">
                    <FileTypeBadge fileType={asset.fileType} />
                    <p className="font-display font-black text-lg uppercase tracking-tight mt-2 leading-tight break-all">
                      {asset.filename}
                    </p>
                  </div>

                  {/* Details grid */}
                  <div className="px-5 py-4 border-b-2 border-[var(--color-border)]">
                    <p className="font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)] mb-3">Details</p>
                    <div className="space-y-2">
                      <MetaRow label="Size"   value={formatFileSize(asset.size)} />
                      <MetaRow label="Type"   value={asset.mimeType} />
                      <MetaRow label="Date"   value={formatUploadDate(asset.uploadedAt)} />
                      {formatDimensions(asset.width, asset.height) && (
                        <MetaRow label="Dims" value={formatDimensions(asset.width, asset.height)} />
                      )}
                      {formatDuration(asset.duration) && (
                        <MetaRow label="Duration" value={formatDuration(asset.duration)} />
                      )}
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="px-5 py-4 border-b-2 border-[var(--color-border)]">
                    <p className="font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)] mb-3">Tags</p>
                    <TagInput
                      assetId={asset.id}
                      currentTags={asset.tags}
                    />
                  </div>

                  {/* Description */}
                  <div className="px-5 py-4 border-b-2 border-[var(--color-border)]">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-meta)]">Description</p>
                      {!editingDesc && (
                        <button onClick={() => setEditingDesc(true)} className="text-[var(--color-text-meta)] hover:text-cyan">
                          <Edit3 size={12} />
                        </button>
                      )}
                    </div>
                    {editingDesc ? (
                      <div className="space-y-2">
                        <textarea
                          value={descValue}
                          onChange={(e) => setDescValue(e.target.value)}
                          rows={3}
                          className="w-full bg-[var(--color-bg-secondary)] border-2 border-cyan p-2 text-sm font-body resize-none outline-none text-[var(--color-text-primary)]"
                        />
                        <div className="flex gap-2">
                          <button onClick={saveDesc} className="flex items-center gap-1 px-2 py-1 bg-neon text-black border-2 border-[var(--color-border)] font-mono text-[10px] uppercase">
                            <Check size={10} /> Save
                          </button>
                          <button onClick={() => setEditingDesc(false)} className="px-2 py-1 border-2 border-[var(--color-border)] font-mono text-[10px] uppercase text-[var(--color-text-meta)]">
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                        {asset.description || (
                          <span className="font-mono text-[10px] text-[var(--color-text-meta)]">// no description</span>
                        )}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="px-5 py-4 flex flex-col gap-3 mt-auto">
                    <a
                      href={`${fileUrl}?download=true`}
                      download={asset.filename}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 bg-cyan text-black border-2 border-[var(--color-border)] font-display font-bold uppercase tracking-widest text-sm"
                      style={{ boxShadow: 'var(--shadow-button)' }}
                    >
                      <Download size={14} /> Download
                    </a>

                    <button
                      onClick={handleDelete}
                      className={[
                        'flex items-center justify-center gap-2 px-5 py-2.5 border-2 border-[var(--color-border)]',
                        'font-display font-bold uppercase tracking-widest text-sm transition-colors',
                        deleteConfirm
                          ? 'bg-red text-white'
                          : 'bg-transparent text-red hover:bg-red hover:text-white',
                      ].join(' ')}
                      style={{ boxShadow: 'var(--shadow-button)' }}
                    >
                      <Trash2 size={14} />
                      {deleteConfirm ? 'Confirm Delete' : 'Delete Asset'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function MetaRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-meta)] flex-shrink-0 w-20">{label}</span>
      <span className="font-mono text-[10px] text-[var(--color-text-primary)] text-right break-all">{value}</span>
    </div>
  );
}
