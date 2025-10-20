import { Router } from 'express';
import { login, register, getProfile } from '../controllers/auth';
import { validateRequest } from '../middleware/validation';
import { auth } from '../middleware/auth';
import { loginSchema, createUserSchema } from '../validation/schemas';

const router = Router();

// Rutas públicas
router.post('/login', loginSchema, validateRequest, login);
router.post('/register', createUserSchema, validateRequest, register);

// Rutas protegidas
router.get('/profile', auth, getProfile);

export default router;