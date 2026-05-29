import { prisma } from '../config/database.config.js';

export const tagRepository = {
  async findAll() {
    return prisma.tag.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { assets: true } } },
    });
  },

  async findById(id) {
    return prisma.tag.findUnique({ where: { id } });
  },

  async findByName(name) {
    return prisma.tag.findUnique({ where: { name } });
  },

  async search(query, limit = 10) {
    return prisma.tag.findMany({
      where: { label: { contains: query, mode: 'insensitive' } },
      take: limit,
      orderBy: { name: 'asc' },
      include: { _count: { select: { assets: true } } },
    });
  },

  async create({ name, label }) {
    return prisma.tag.create({ data: { name, label } });
  },

  async delete(id) {
    await prisma.tag.delete({ where: { id } });
  },

  async countAssets(tagId) {
    return prisma.assetTag.count({ where: { tagId } });
  },
};
