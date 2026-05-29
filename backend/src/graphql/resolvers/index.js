import { assetResolvers } from './asset.resolvers.js';
import { tagResolvers } from './tag.resolvers.js';

export const mergedResolvers = {
  Query: {
    ...assetResolvers.Query,
    ...tagResolvers.Query,
  },
  Mutation: {
    ...assetResolvers.Mutation,
    ...tagResolvers.Mutation,
  },
  Asset: assetResolvers.Asset,
  Tag: tagResolvers.Tag,
};
