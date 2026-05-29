export const assetTypeDefs = /* GraphQL */ `
  enum FileType {
    IMAGE
    PDF
    VIDEO
  }

  enum AssetOrderBy {
    UPLOADED_AT_ASC
    UPLOADED_AT_DESC
    SIZE_ASC
    SIZE_DESC
    FILENAME_ASC
    FILENAME_DESC
  }

  type Asset {
    id: ID!
    filename: String!
    publicUrl: String!
    mimeType: String!
    fileType: FileType!
    size: Int!
    width: Int
    height: Int
    duration: Float
    description: String
    uploadedAt: String!
    updatedAt: String!
    tags: [Tag!]!
  }

  type AssetConnection {
    edges: [AssetEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
  }

  type AssetEdge {
    node: Asset!
    cursor: String!
  }

  type PageInfo {
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
    startCursor: String
    endCursor: String
  }

  input AssetFilterInput {
    fileType: [FileType!]
    tags: [String!]
    search: String
    uploadedAfter: String
    uploadedBefore: String
  }

  input UpdateAssetInput {
    description: String
    tags: [String!]
  }

  extend type Query {
    assets(
      filter: AssetFilterInput
      orderBy: AssetOrderBy
      first: Int
      after: String
    ): AssetConnection!

    asset(id: ID!): Asset
  }

  extend type Mutation {
    updateAsset(id: ID!, input: UpdateAssetInput!): Asset!
    deleteAsset(id: ID!): Boolean!
    addTagToAsset(assetId: ID!, tagId: ID!): Asset!
    removeTagFromAsset(assetId: ID!, tagId: ID!): Asset!
  }
`;
