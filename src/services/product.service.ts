import { BaseService } from './base.service';
import { AppError } from '../utils/response';

interface PrismaKnownError {
  code: string;
  meta?: { target: string[] };
}

export class ProductService extends BaseService {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    include?: any;
  }) {
    try {
      return await this.prisma.product.findMany(params);
    } catch (error) {
      throw new AppError('Error al obtener productos', 500);
    }
  }

  async findById(id: string) {
    try {
      return await this.prisma.product.findUnique({
        where: { id },
        include: { category: true }
      });
    } catch (error) {
      throw new AppError('Error al obtener el producto', 500);
    }
  }

  async create(data: {
    name: string;
    description?: string | null;
    price: number;
    imageUrl?: string | null;
    categoryId: string;
    inStock?: boolean;
    featured?: boolean;
  }) {
    try {
      return await this.prisma.product.create({
        data,
        include: { category: true }
      });
    } catch (error) {
      const prismaError = error as PrismaKnownError;
      if (prismaError.code === 'P2003') {
        throw new AppError('La categoría especificada no existe', 400);
      }
      throw new AppError('Error al crear el producto', 500);
    }
  }

  async update(id: string, data: {
    name?: string;
    description?: string | null;
    price?: number;
    imageUrl?: string | null;
    categoryId?: string;
    inStock?: boolean;
    featured?: boolean;
  }) {
    try {
      return await this.prisma.product.update({
        where: { id },
        data,
        include: { category: true }
      });
    } catch (error) {
      const prismaError = error as PrismaKnownError;
      if (prismaError.code === 'P2025') {
        throw new AppError('Producto no encontrado', 404);
      }
      if (prismaError.code === 'P2003') {
        throw new AppError('La categoría especificada no existe', 400);
      }
      throw new AppError('Error al actualizar el producto', 500);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.product.delete({
        where: { id }
      });
    } catch (error) {
      const prismaError = error as PrismaKnownError;
      if (prismaError.code === 'P2025') {
        throw new AppError('Producto no encontrado', 404);
      }
      throw new AppError('Error al eliminar el producto', 500);
    }
  }

  async findByCategory(categoryId: string) {
    try {
      return await this.prisma.product.findMany({
        where: { categoryId },
        include: { category: true },
        orderBy: { createdAt: 'desc' }
      });
    } catch (error) {
      throw new AppError('Error al obtener productos por categoría', 500);
    }
  }

  async findFeatured(limit: number = 6) {
    try {
      return await this.prisma.product.findMany({
        where: { featured: true },
        take: limit,
        include: { category: true },
        orderBy: { createdAt: 'desc' }
      });
    } catch (error) {
      throw new AppError('Error al obtener productos destacados', 500);
    }
  }
}