import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * URL-synced filter state. Shareable filtered views are first-class.
 * Reads from and writes to URL search params so filters survive page refresh.
 */
export function useFilters() {
  const [params, setParams] = useSearchParams();

  const filters = useMemo(
    () => ({
      search:       params.get('q') ?? '',
      fileTypes:    params.getAll('type'),
      tags:         params.getAll('tag'),
      uploadedAfter:  params.get('after') ?? '',
      uploadedBefore: params.get('before') ?? '',
      orderBy:      params.get('sort') ?? 'UPLOADED_AT_DESC',
    }),
    [params],
  );

  const setFilter = useCallback(
    (key, value) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        if (key === 'fileTypes' || key === 'tags') {
          next.delete(key === 'fileTypes' ? 'type' : 'tag');
          value.forEach((v) => next.append(key === 'fileTypes' ? 'type' : 'tag', v));
        } else {
          const paramKey = { search: 'q', uploadedAfter: 'after', uploadedBefore: 'before', orderBy: 'sort' }[key] ?? key;
          if (value) next.set(paramKey, value);
          else next.delete(paramKey);
        }
        return next;
      });
    },
    [setParams],
  );

  const clearAll = useCallback(() => setParams({}), [setParams]);

  const hasActiveFilters = Boolean(
    filters.search ||
    filters.fileTypes.length ||
    filters.tags.length ||
    filters.uploadedAfter ||
    filters.uploadedBefore,
  );

  // Shape expected by GET_ASSETS GraphQL variable
  const graphqlFilter = useMemo(() => {
    const f = {};
    if (filters.search)        f.search = filters.search;
    if (filters.fileTypes.length) f.fileType = filters.fileTypes;
    if (filters.tags.length)   f.tags = filters.tags;
    if (filters.uploadedAfter) f.uploadedAfter = filters.uploadedAfter;
    if (filters.uploadedBefore) f.uploadedBefore = filters.uploadedBefore;
    return Object.keys(f).length ? f : undefined;
  }, [filters]);

  return { filters, setFilter, clearAll, hasActiveFilters, graphqlFilter };
}
