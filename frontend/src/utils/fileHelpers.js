export function formatFileSize(bytes) {
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getFileExtension(filename) {
  return filename.split('.').pop()?.toUpperCase() ?? '';
}

export function getFileTypeLabel(fileType) {
  return { IMAGE: 'Image', PDF: 'PDF', VIDEO: 'Video' }[fileType] ?? fileType;
}

export function formatDimensions(width, height) {
  if (!width || !height) return null;
  return `${width} × ${height} px`;
}

export function formatDuration(seconds) {
  if (!seconds) return null;
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
