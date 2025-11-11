// One-off backfill script to copy legacy `image` values into the new `images` array
// Run this after running `npx prisma migrate dev` so Prisma client is up-to-date.

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Fetching posts...');
  const posts = await prisma.post.findMany({ select: { id: true, image: true, images: true } });
  console.log(`Found ${posts.length} posts`);
  let updated = 0;
  for (const p of posts) {
    // If images already populated (non-empty), skip
    if (Array.isArray(p.images) && p.images.length > 0) continue;
    const image = p.image;
    if (image) {
      await prisma.post.update({ where: { id: p.id }, data: { images: [image] } });
      updated++;
    } else {
      // ensure images is an empty array (some DBs may default), set to []
      await prisma.post.update({ where: { id: p.id }, data: { images: [] } });
    }
  }
  console.log(`Backfill complete — updated ${updated} posts`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
