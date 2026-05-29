// Resolvers are intentionally thin — parse args, delegate to service, return data.
// ADR: No business logic or Prisma calls here. Context carries pre-wired services.

export const assetResolvers = {
  Query: {
    assets: (_parent, { filter, orderBy, first = 20, after }, { assetService }) =>
      assetService.findMany({ filter, orderBy, first, after }),

    asset: (_parent, { id }, { assetService }) =>
      assetService.findById(id).catch(() => null),
  },

  Mutation: {
    updateAsset: (_parent, { id, input }, { assetService }) =>
      assetService.updateAsset(id, input),

    deleteAsset: (_parent, { id }, { assetService }) =>
      assetService.deleteAsset(id),

    addTagToAsset: (_parent, { assetId, tagId }, { assetService }) =>
      assetService.addTag(assetId, tagId),

    removeTagFromAsset: (_parent, { assetId, tagId }, { assetService }) =>
      assetService.removeTag(assetId, tagId),
  },

  Asset: {
    uploadedAt: (parent) =>
      parent.uploadedAt instanceof Date
        ? parent.uploadedAt.toISOString()
        : parent.uploadedAt,
    updatedAt: (parent) =>
      parent.updatedAt instanceof Date
        ? parent.updatedAt.toISOString()
        : parent.updatedAt,
    tags: (parent) => parent.tags ?? [],
  },
};
