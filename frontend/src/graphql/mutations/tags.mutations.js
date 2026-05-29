import { gql } from '@apollo/client';

export const CREATE_TAG = gql`
  mutation CreateTag($input: CreateTagInput!) {
    createTag(input: $input) { id name label assetCount }
  }
`;

export const ADD_TAG_TO_ASSET = gql`
  mutation AddTagToAsset($assetId: ID!, $tagId: ID!) {
    addTagToAsset(assetId: $assetId, tagId: $tagId) {
      id tags { id name label }
    }
  }
`;

export const REMOVE_TAG_FROM_ASSET = gql`
  mutation RemoveTagFromAsset($assetId: ID!, $tagId: ID!) {
    removeTagFromAsset(assetId: $assetId, tagId: $tagId) {
      id tags { id name label }
    }
  }
`;
