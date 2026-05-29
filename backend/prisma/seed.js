/**
 * Seed: 10 tags + 30 asset records (DB only — no binary files committed).
 * publicUrl points to placeholder paths. Seed is for query/filter/search testing.
 */
import { PrismaClient } from '@prisma/client';
import { createId } from '@paralleldrive/cuid2';

const prisma = new PrismaClient();

const TAG_DEFINITIONS = [
  { name: 'brand-assets',   label: 'Brand Assets'   },
  { name: 'marketing',      label: 'Marketing'       },
  { name: 'product-photos', label: 'Product Photos'  },
  { name: 'videos',         label: 'Videos'          },
  { name: 'documents',      label: 'Documents'       },
  { name: 'presentations',  label: 'Presentations'   },
  { name: 'social-media',   label: 'Social Media'    },
  { name: 'internal',       label: 'Internal'        },
  { name: 'archive',        label: 'Archive'         },
  { name: 'misc',           label: 'Misc'            },
];

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const IMAGE_ASSETS = [
  { filename: 'hero-banner.jpg',        mimeType: 'image/jpeg',  size: 2_450_000, width: 1920, height: 1080, daysAgo: 1,  tagNames: ['brand-assets', 'marketing'],      description: 'Main hero banner for the website' },
  { filename: 'car-detail-front.jpg',   mimeType: 'image/jpeg',  size: 3_200_000, width: 2560, height: 1440, daysAgo: 2,  tagNames: ['product-photos'],                 description: 'Front angle product shot' },
  { filename: 'logo-dark.png',          mimeType: 'image/png',   size:   145_000, width: 800,  height: 200,  daysAgo: 3,  tagNames: ['brand-assets'],                   description: 'Dark background logo variant' },
  { filename: 'logo-light.png',         mimeType: 'image/png',   size:   140_000, width: 800,  height: 200,  daysAgo: 3,  tagNames: ['brand-assets'],                   description: 'Light background logo variant' },
  { filename: 'instagram-post-01.jpg',  mimeType: 'image/jpeg',  size: 1_100_000, width: 1080, height: 1080, daysAgo: 4,  tagNames: ['social-media', 'marketing'],      description: null },
  { filename: 'instagram-post-02.jpg',  mimeType: 'image/jpeg',  size: 1_050_000, width: 1080, height: 1080, daysAgo: 5,  tagNames: ['social-media'],                   description: null },
  { filename: 'team-photo.webp',        mimeType: 'image/webp',  size:   980_000, width: 1600, height: 900,  daysAgo: 7,  tagNames: ['internal'],                       description: 'Annual team photo 2024' },
  { filename: 'car-interior.jpg',       mimeType: 'image/jpeg',  size: 2_800_000, width: 2048, height: 1365, daysAgo: 8,  tagNames: ['product-photos', 'brand-assets'], description: 'Interior cabin detail shot' },
  { filename: 'event-banner.gif',       mimeType: 'image/gif',   size:   560_000, width: 728,  height: 90,   daysAgo: 10, tagNames: ['marketing'],                      description: 'Animated event promotion banner' },
  { filename: 'texture-carbon.webp',    mimeType: 'image/webp',  size:   320_000, width: 512,  height: 512,  daysAgo: 12, tagNames: ['misc'],                           description: 'Carbon fibre texture asset' },
  { filename: 'product-render-01.png',  mimeType: 'image/png',   size: 4_500_000, width: 3840, height: 2160, daysAgo: 14, tagNames: ['product-photos', 'marketing'],    description: '4K CGI product render' },
  { filename: 'icon-pack.png',          mimeType: 'image/png',   size:   210_000, width: 1024, height: 1024, daysAgo: 16, tagNames: ['brand-assets'],                   description: 'Full icon set sprite sheet' },
  { filename: 'trade-show-booth.jpg',   mimeType: 'image/jpeg',  size: 3_700_000, width: 4032, height: 3024, daysAgo: 20, tagNames: ['internal', 'archive'],            description: 'Motorexpo booth setup 2023' },
  { filename: 'colour-palette.png',     mimeType: 'image/png',   size:    95_000, width: 1200, height: 630,  daysAgo: 22, tagNames: ['brand-assets', 'internal'],       description: null },
  { filename: 'car-360-frame-01.webp',  mimeType: 'image/webp',  size: 1_800_000, width: 2560, height: 1440, daysAgo: 25, tagNames: ['product-photos'],                 description: 'Frame 1 of 360-degree spin' },
];

const PDF_ASSETS = [
  { filename: 'brand-guidelines-v3.pdf', mimeType: 'application/pdf', size: 8_500_000, daysAgo: 5,  tagNames: ['brand-assets', 'internal'],   description: 'Official brand guidelines document' },
  { filename: 'press-kit-2024.pdf',      mimeType: 'application/pdf', size: 12_000_000, daysAgo: 10, tagNames: ['marketing', 'presentations'], description: 'Press kit for media outreach' },
  { filename: 'product-spec-sheet.pdf',  mimeType: 'application/pdf', size: 3_200_000, daysAgo: 11, tagNames: ['documents', 'product-photos'], description: 'Technical specifications PDF' },
  { filename: 'partnership-deck.pdf',    mimeType: 'application/pdf', size: 6_100_000, daysAgo: 15, tagNames: ['presentations', 'internal'],  description: null },
  { filename: 'terms-of-service.pdf',    mimeType: 'application/pdf', size: 1_050_000, daysAgo: 18, tagNames: ['documents'],                  description: 'Legal — Terms of Service v2' },
  { filename: 'investor-update-q3.pdf',  mimeType: 'application/pdf', size: 4_300_000, daysAgo: 21, tagNames: ['internal', 'archive'],        description: null },
  { filename: 'event-recap-2023.pdf',    mimeType: 'application/pdf', size: 9_700_000, daysAgo: 26, tagNames: ['archive', 'marketing'],       description: 'Year-end event summary report' },
  { filename: 'onboarding-guide.pdf',    mimeType: 'application/pdf', size: 2_400_000, daysAgo: 29, tagNames: ['internal', 'documents'],      description: 'New employee onboarding guide' },
];

const VIDEO_ASSETS = [
  { filename: 'launch-reel-2024.mp4',   mimeType: 'video/mp4',       size: 85_000_000, daysAgo: 6,  tagNames: ['marketing', 'brand-assets'],  description: 'Official 2024 product launch video' },
  { filename: 'behind-scenes-edit.mp4', mimeType: 'video/mp4',       size: 52_000_000, daysAgo: 9,  tagNames: ['videos', 'internal'],         description: 'BTS footage from the studio shoot' },
  { filename: 'social-clip-15s.mp4',    mimeType: 'video/mp4',       size: 18_000_000, daysAgo: 13, tagNames: ['social-media', 'marketing'],  description: '15-second cut for Instagram Reels' },
  { filename: 'car-reveal.mov',         mimeType: 'video/quicktime',  size: 94_000_000, daysAgo: 17, tagNames: ['brand-assets', 'videos'],     description: 'High-res original reveal footage' },
  { filename: 'explainer-animation.webm', mimeType: 'video/webm',    size: 31_000_000, daysAgo: 19, tagNames: ['marketing', 'presentations'], description: 'Product explainer animation' },
  { filename: 'testimonial-edit.mp4',   mimeType: 'video/mp4',       size: 44_000_000, daysAgo: 23, tagNames: ['marketing'],                  description: null },
  { filename: 'archive-promo-2022.mp4', mimeType: 'video/mp4',       size: 67_000_000, daysAgo: 28, tagNames: ['archive'],                    description: 'Archived promo from previous model year' },
];

async function main() {
  console.log('🌱 Seeding database…');

  await prisma.assetTag.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.tag.deleteMany();

  const tags = await Promise.all(
    TAG_DEFINITIONS.map((t) =>
      prisma.tag.create({ data: { id: createId(), name: t.name, label: t.label } }),
    ),
  );

  const tagMap = Object.fromEntries(tags.map((t) => [t.name, t.id]));

  const allAssetDefs = [
    ...IMAGE_ASSETS.map((a) => ({ ...a, fileType: 'IMAGE' })),
    ...PDF_ASSETS.map((a)  => ({ ...a, fileType: 'PDF',   width: null, height: null })),
    ...VIDEO_ASSETS.map((a) => ({ ...a, fileType: 'VIDEO', width: null, height: null })),
  ];

  for (let i = 0; i < allAssetDefs.length; i++) {
    const def = allAssetDefs[i];
    const assetId = createId();
    const subdir = def.fileType === 'IMAGE' ? 'images' : def.fileType === 'PDF' ? 'pdfs' : 'videos';
    const ext = def.filename.split('.').pop();
    const storageName = `${assetId}.${ext}`;

    // Soft-delete one asset to verify filter behaviour (the last video)
    const deletedAt = i === allAssetDefs.length - 1 ? new Date() : null;

    await prisma.asset.create({
      data: {
        id:          assetId,
        filename:    def.filename,
        storagePath: `${subdir}/${storageName}`,
        publicUrl:   `/api/files/${assetId}`,
        mimeType:    def.mimeType,
        fileType:    def.fileType,
        size:        def.size,
        width:       def.width ?? null,
        height:      def.height ?? null,
        duration:    def.fileType === 'VIDEO' ? randomInt(30, 300) : null,
        description: def.description ?? null,
        uploadedAt:  daysAgo(def.daysAgo),
        deletedAt,
        tags: {
          create: def.tagNames.map((name) => ({
            tag: { connect: { id: tagMap[name] } },
          })),
        },
      },
    });
  }

  console.log(`✅ Seeded ${tags.length} tags and ${allAssetDefs.length} assets (1 soft-deleted)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
