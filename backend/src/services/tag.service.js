import { tagRepository } from '../repositories/tag.repository.js';
import { slugify } from '../shared/utils/slugify.js';
import { ConflictError } from '../shared/errors/ConflictError.js';
import { NotFoundError } from '../shared/errors/NotFoundError.js';

export const tagService = {
  async findAll() {
    const tags = await tagRepository.findAll();
    return tags.map((t) => ({ ...t, assetCount: t._count.assets }));
  },

  async suggest(query, limit = 10) {
    const tags = await tagRepository.search(query, limit);
    return tags.map((t) => ({ ...t, assetCount: t._count.assets }));
  },

  async create({ label }) {
    const name = slugify(label);
    const existing = await tagRepository.findByName(name);
    if (existing) throw new ConflictError(`Tag "${name}" already exists`);
    const tag = await tagRepository.create({ name, label });
    return { ...tag, assetCount: 0 };
  },

  async delete(id) {
    const tag = await tagRepository.findById(id);
    if (!tag) throw new NotFoundError('Tag');
    await tagRepository.delete(id);
    return true;
  },

  async getAssetCount(tagId) {
    return tagRepository.countAssets(tagId);
  },
};
