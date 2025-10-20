import { PrismaClient } from '@prisma/client';
import { BaseService } from './base.service';
import { AppError } from '../utils/response';

interface PrismaKnownError {
  code: string;
  meta?: { target: string[] };
}

export class CategoryService extends BaseService {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    include?: any;
  }) {
    try {
      return await this.prisma.category.findMany(params);
    } catch (error) {
      throw new AppError('Error al obtener categorías', 500);
    }
  }

  async findById(id: string) {
    try {
      return await this.prisma.category.findUnique({
        where: { id },
        include: { products: true }
      });
    } catch (error) {
      throw new AppError('Error al obtener la categoría', 500);
    }
  }

  async create(data: {
    name: string;
    slug: string;
    description?: string | null;
  }) {
    try {
      return await this.prisma.category.create({
        data,
        include: { products: true }
      });
    } catch (error) {
      const prismaError = error as PrismaKnownError;
      if (prismaError.code === 'P2002') {
        throw new AppError('Ya existe una categoría con este slug', 400);
      }
      throw new AppError('Error al crear la categoría', 500);
    }
  }

  async update(id: string, data: {
    name?: string;
    slug?: string;
    description?: string | null;
  }) {
    try {
      return await this.prisma.category.update({
        where: { id },
        data,
        include: { products: true }
      });
    } catch (error) {
      const prismaError = error as PrismaKnownError;
      if (prismaError.code === 'P2002') {
        throw new AppError('Ya existe una categoría con este slug', 400);
      }
      if (prismaError.code === 'P2025') {
        throw new AppError('Categoría no encontrada', 404);
      }
      throw new AppError('Error al actualizar la categoría', 500);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.category.delete({
        where: { id }
      });
    } catch (error) {
      const prismaError = error as PrismaKnownError;
      if (prismaError.code === 'P2025') {
        throw new AppError('Categoría no encontrada', 404);
      }
      throw new AppError('Error al eliminar la categoría', 500);
    }
  }
}