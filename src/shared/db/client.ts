import 'server-only';
import { PrismaClient } from '@prisma/client';
import { isDevelopment, isProduction } from '@/shared/config/env';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: isDevelopment() ? ['query', 'error', 'warn'] : ['error'],
  });

if (!isProduction()) globalForPrisma.prisma = prisma;
