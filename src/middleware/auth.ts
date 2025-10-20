import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/response';
import { AuthRequest } from '../types/auth';

export const auth = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      throw new AppError('Token no proporcionado', 401);
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new AppError('Token no válido', 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string; email: string; role: 'USER' | 'ADMIN' };
    req.user = decoded;
    next();
  } catch (error) {
    next(new AppError('Token no válido o expirado', 401));
  }
};

export const requireRole = (roles: ('USER' | 'ADMIN')[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('No autorizado', 401);
    }

    if (!roles.includes(req.user.role)) {
      throw new AppError('No tienes permisos suficientes', 403);
    }

    next();
  };
};