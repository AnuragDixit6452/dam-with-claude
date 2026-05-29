import axios from 'axios';
import { useCallback, useState } from 'react';
import { useApolloClient } from '@apollo/client';
import { GET_ASSETS } from '../graphql/queries/assets.queries.js';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export function useUpload() {
  const [uploads, setUploads] = useState({});
  const client = useApolloClient();

  const uploadFile = useCallback(
    async (file, metadata = {}) => {
      const fileId = crypto.randomUUID();
      const formData = new FormData();
      formData.append('file', file);
      if (metadata.description) formData.append('description', metadata.description);
      if (metadata.tags?.length) formData.append('tags', metadata.tags.join(','));

      setUploads((prev) => ({
        ...prev,
        [fileId]: { progress: 0, status: 'uploading', file, name: file.name },
      }));

      try {
        const { data } = await axios.post(`${API_URL}/upload`, formData, {
          onUploadProgress: (e) => {
            const progress = e.total ? Math.round((e.loaded * 100) / e.total) : 0;
            setUploads((prev) => ({
              ...prev,
              [fileId]: { ...prev[fileId], progress },
            }));
          },
        });

        setUploads((prev) => ({
          ...prev,
          [fileId]: { ...prev[fileId], status: 'success', progress: 100, asset: data.data },
        }));

        // Invalidate Apollo cache so the asset list refreshes
        client.refetchQueries({ include: [GET_ASSETS] });

        // Auto-remove successful upload after 3s
        setTimeout(() => {
          setUploads((prev) => {
            const next = { ...prev };
            delete next[fileId];
            return next;
          });
        }, 3000);

        return data.data;
      } catch (error) {
        const errPayload = error.response?.data?.error;
        setUploads((prev) => ({
          ...prev,
          [fileId]: {
            ...prev[fileId],
            status: 'error',
            error: errPayload ?? { code: 'UNKNOWN', message: error.message },
          },
        }));
        throw error;
      }
    },
    [client],
  );

  const dismissUpload = useCallback((fileId) => {
    setUploads((prev) => {
      const next = { ...prev };
      delete next[fileId];
      return next;
    });
  }, []);

  const uploadList = Object.entries(uploads).map(([id, u]) => ({ id, ...u }));

  return { uploads, uploadList, uploadFile, dismissUpload };
}
