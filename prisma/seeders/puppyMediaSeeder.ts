import { PrismaClient } from '@prisma/client';

interface PuppyMediaData {
  puppyId: number;
  mediaUrl: string;
  mediaType: 'image';
}

const imageUrls = [
  'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1546527868-ccb7ee7dfa6a?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1547407139-3c921a66005c?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1558788353-f76d92427f16?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1547407139-3c921a66005c?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&h=600&fit=crop',
];

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function generatePuppyMediaData(
  puppyIds: number[],
  mediaPerPuppy: number
): PuppyMediaData[] {
  return puppyIds.flatMap(puppyId =>
    Array.from({ length: mediaPerPuppy }, () => ({
      puppyId,
      mediaUrl: getRandomElement(imageUrls),
      mediaType: 'image' as const,
    }))
  );
}

export async function seedPuppyMedia(prisma: PrismaClient) {
  const puppies = await prisma.puppy.findMany({ select: { id: true } });

  if (puppies.length === 0) {
    throw new Error('No puppies available. Run PuppySeeder first.');
  }

  const mediaPerPuppy = 4;
  const mediaData = generatePuppyMediaData(
    puppies.map(puppy => puppy.id),
    mediaPerPuppy
  );
  const { count } = await prisma.puppyMedia.createMany({ data: mediaData });

  return { mediaCreated: count };
}
