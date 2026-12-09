import { PrismaClient } from '@prisma/client';
import { seedCategories } from './seeders/categorySeeder';
import { seedPuppies } from './seeders/puppySeeder';
import { seedPuppyMedia } from './seeders/puppyMediaSeeder';

const LOCAL_DATABASE_HOSTS = ['localhost', '127.0.0.1', 'mysql'];

// the seed wipes the tables it fills, so it must never reach a shared database
function assertLocalDatabase(): void {
  const databaseUrl = process.env.DATABASE_URL;
  const host = databaseUrl ? new URL(databaseUrl).hostname : '';

  if (!LOCAL_DATABASE_HOSTS.includes(host)) {
    throw new Error(
      `Refusing to seed: DATABASE_URL host "${host}" is not a local database.`
    );
  }
}

async function clearSeededTables(prisma: PrismaClient): Promise<void> {
  await prisma.$transaction([
    prisma.puppyMedia.deleteMany(),
    prisma.puppy.deleteMany(),
    prisma.category.deleteMany(),
  ]);
}

async function main() {
  assertLocalDatabase();
  const prisma = new PrismaClient();

  console.log('Starting seeding process...\n');

  try {
    console.log('Clearing seeded tables...');
    await clearSeededTables(prisma);

    console.log('Seeding categories...');
    const categoriesResult = await seedCategories(prisma);
    console.log(`${categoriesResult.categoriesCreated} categories created\n`);

    console.log('Seeding puppies...');
    const puppiesResult = await seedPuppies(prisma);
    console.log(`${puppiesResult.puppiesCreated} puppies created\n`);

    console.log('Seeding puppy media...');
    const mediaResult = await seedPuppyMedia(prisma);
    console.log(`${mediaResult.mediaCreated} media files created\n`);

    console.log('Seeding completed successfully!');
    console.log('Summary:');
    console.log(`   - Categories: ${categoriesResult.categoriesCreated}`);
    console.log(`   - Puppies: ${puppiesResult.puppiesCreated}`);
    console.log(`   - Media: ${mediaResult.mediaCreated}`);
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
