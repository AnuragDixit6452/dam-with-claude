export const tagResolvers = {
  Query: {
    tags: (_parent, _args, { tagService }) => tagService.findAll(),

    tagSuggestions: (_parent, { query, limit }, { tagService }) =>
      tagService.suggest(query, limit ?? 10),
  },

  Mutation: {
    createTag: (_parent, { input }, { tagService }) => tagService.create(input),

    deleteTag: (_parent, { id }, { tagService }) => tagService.delete(id),
  },

  Tag: {
    // assetCount is already populated by tagService — resolver is a pass-through
    assetCount: (parent, _args, { tagService }) =>
      parent.assetCount !== undefined
        ? parent.assetCount
        : tagService.getAssetCount(parent.id),
  },
};
