import { createSchema } from 'graphql-yoga';
import { assetTypeDefs } from './asset.schema.js';
import { tagTypeDefs } from './tag.schema.js';
import { mergedResolvers } from '../resolvers/index.js';

// Base types required when using `extend type Query/Mutation` across schema files
const baseTypeDefs = /* GraphQL */ `
  type Query
  type Mutation
`;

export const schema = createSchema({
  typeDefs: [baseTypeDefs, assetTypeDefs, tagTypeDefs],
  resolvers: mergedResolvers,
});
