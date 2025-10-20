import { PrismaClient } from '@prisma/client';

export class BaseService {
  protected prisma: PrismaClient;
  private static _instance: PrismaClient;

  constructor() {
    if (!BaseService._instance) {
      BaseService._instance = new PrismaClient();
    }
    this.prisma = BaseService._instance;
  }

  async connect(): Promise<void> {
    await this.prisma.$connect();
  }

  async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
  }

  protected handleError(error: unknown): never {
    console.error('Database error:', error);
    throw error;
  }
}