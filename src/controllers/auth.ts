import { Response } from 'express';
import { UserService } from '../services/user.service';
import { validationResult } from 'express-validator';
import { AppError } from '../utils/response';
import { AuthRequest } from '../types/auth';

const userService = new UserService();

export const login = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Datos de validación incorrectos', 400);
    }

    const { email, password } = req.body;
    const user = await userService.findByEmail(email);

    if (!user) {
      throw new AppError('Usuario no encontrado', 404);
    }

    const isValid = await userService.validatePassword(user, password);
    if (!isValid) {
      throw new AppError('Contraseña incorrecta', 401);
    }

    const token = userService.generateToken(user);
    res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

export const register = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Datos de validación incorrectos', 400);
    }

    const { email, password, name } = req.body;
    const existingUser = await userService.findByEmail(email);

    if (existingUser) {
      throw new AppError('El email ya está registrado', 400);
    }

    const user = await userService.create({ email, password, name });
    const token = userService.generateToken(user);

    res.status(201).json({ 
      token, 
      user: { id: user.id, email: user.email, role: user.role } 
    });
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError('No autorizado', 401);
    }

    const user = await userService.findById(userId);
    if (!user) {
      throw new AppError('Usuario no encontrado', 404);
    }

    res.json({ user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};