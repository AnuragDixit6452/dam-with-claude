import { useQuery } from '@apollo/client';
import { GET_ASSETS } from '../graphql/queries/assets.queries.js';

export function useAssets({ filter, orderBy = 'UPLOADED_AT_DESC', first = 24 } = {}) {
  const { data, loading, error, fetchMore } = useQuery(GET_ASSETS, {
    variables: { filter, orderBy, first },
    notifyOnNetworkStatusChange: true,
  });

  const assets = data?.assets?.edges?.map((e) => e.node) ?? [];
  const pageInfo = data?.assets?.pageInfo ?? { hasNextPage: false, endCursor: null };
  const totalCount = data?.assets?.totalCount ?? 0;

  const loadMore = () => {
    if (!pageInfo.hasNextPage) return;
    fetchMore({
      variables: { after: pageInfo.endCursor, filter, orderBy, first },
    });
  };

  return { assets, loading, error, totalCount, pageInfo, loadMore };
}
