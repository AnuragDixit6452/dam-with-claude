import { gql } from '@apollo/client';

export const GET_TAGS = gql`
  query GetTags {
    tags { id name label assetCount }
  }
`;

export const TAG_SUGGESTIONS = gql`
  query TagSuggestions($query: String!, $limit: Int) {
    tagSuggestions(query: $query, limit: $limit) { id name label assetCount }
  }
`;
