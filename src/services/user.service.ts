import { BaseService } from './base.service';
import { AppError } from '../utils/response';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

interface PrismaKnownError {
  code: string;
  meta?: { target: string[] };
}

interface User {
  id: string;
  email: string;
  password: string;
  role: 'USER' | 'ADMIN';
}

export class UserService extends BaseService {
  private readonly SALT_ROUNDS = 10;

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
  }) {
    try {
      return await this.prisma.user.findMany(params);
    } catch (error) {
      throw new AppError('Error al obtener usuarios', 500);
    }
  }

  async findById(id: string) {
    try {
      return await this.prisma.user.findUnique({
        where: { id }
      });
    } catch (error) {
      throw new AppError('Error al obtener el usuario', 500);
    }
  }

  async findByEmail(email: string) {
    try {
      return await this.prisma.user.findUnique({
        where: { email }
      });
    } catch (error) {
      throw new AppError('Error al buscar el usuario', 500);
    }
  }

  async create(data: {
    email: string;
    password: string;
    name: string;
    role?: 'USER' | 'ADMIN';
  }) {
    try {
      const hashedPassword = await bcrypt.hash(data.password, this.SALT_ROUNDS);
      return await this.prisma.user.create({
        data: {
          ...data,
          password: hashedPassword,
        }
      });
    } catch (error) {
      const prismaError = error as PrismaKnownError;
      if (prismaError.code === 'P2002') {
        throw new AppError('El email ya está registrado', 400);
      }
      throw new AppError('Error al crear el usuario', 500);
    }
  }

  async update(id: string, data: {
    email?: string;
    password?: string;
    name?: string;
    role?: 'USER' | 'ADMIN';
  }) {
    try {
      if (data.password) {
        const hashedPassword = await bcrypt.hash(
          data.password,
          this.SALT_ROUNDS
        );
        data.password = hashedPassword;
      }

      return await this.prisma.user.update({
        where: { id },
        data
      });
    } catch (error) {
      const prismaError = error as PrismaKnownError;
      if (prismaError.code === 'P2025') {
        throw new AppError('Usuario no encontrado', 404);
      }
      if (prismaError.code === 'P2002') {
        throw new AppError('El email ya está registrado', 400);
      }
      throw new AppError('Error al actualizar el usuario', 500);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.user.delete({
        where: { id }
      });
    } catch (error) {
      const prismaError = error as PrismaKnownError;
      if (prismaError.code === 'P2025') {
        throw new AppError('Usuario no encontrado', 404);
      }
      throw new AppError('Error al eliminar el usuario', 500);
    }
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    try {
      return await bcrypt.compare(password, user.password);
    } catch (error) {
      throw new AppError('Error al validar la contraseña', 500);
    }
  }

  generateToken(user: User): string {
    if (!process.env.JWT_SECRET) {
      throw new AppError('JWT_SECRET no configurado', 500);
    }

    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
  }
}