import { PrismaClient } from '../generated/prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Log database URL in development for debugging
if (process.env.NODE_ENV === 'development' && !globalForPrisma.prisma) {
  console.log('[Prisma] DATABASE_URL:', process.env.DATABASE_URL || 'not set')
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma