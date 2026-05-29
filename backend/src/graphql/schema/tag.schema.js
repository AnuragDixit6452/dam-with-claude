export const tagTypeDefs = /* GraphQL */ `
  type Tag {
    id: ID!
    name: String!
    label: String!
    assetCount: Int!
  }

  input CreateTagInput {
    label: String!
  }

  extend type Query {
    tags: [Tag!]!
    tagSuggestions(query: String!, limit: Int): [Tag!]!
  }

  extend type Mutation {
    createTag(input: CreateTagInput!): Tag!
    deleteTag(id: ID!): Boolean!
  }
`;
