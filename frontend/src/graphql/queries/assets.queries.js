import { gql } from '@apollo/client';

export const GET_ASSETS = gql`
  query GetAssets(
    $filter: AssetFilterInput
    $orderBy: AssetOrderBy
    $first: Int
    $after: String
  ) {
    assets(filter: $filter, orderBy: $orderBy, first: $first, after: $after) {
      edges {
        cursor
        node {
          id
          filename
          publicUrl
          fileType
          mimeType
          size
          width
          height
          duration
          description
          uploadedAt
          tags { id name label }
        }
      }
      pageInfo { hasNextPage endCursor }
      totalCount
    }
  }
`;

export const GET_ASSET = gql`
  query GetAsset($id: ID!) {
    asset(id: $id) {
      id
      filename
      publicUrl
      fileType
      mimeType
      size
      width
      height
      duration
      description
      uploadedAt
      updatedAt
      tags { id name label }
    }
  }
`;
