import { createPrisma } from '../src/lib/prisma';
import { seedLibrary } from '../src/modules/exercises/seed-library';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

const prisma = createPrisma(url);
try {
  console.log(`Exercise library: ${await seedLibrary(prisma)} exercises`);
} finally {
  await prisma.$disconnect();
}
