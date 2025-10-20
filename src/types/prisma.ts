import { Prisma, PrismaClient } from '@prisma/client';

export type { Prisma };
export const prisma = new PrismaClient();

// Add this type to handle Prisma errors properly
export interface PrismaError extends Error {
  code: string;
  meta?: { target: string[] };
}