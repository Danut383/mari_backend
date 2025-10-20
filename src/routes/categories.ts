import { Router } from 'express';
import { getCategories, getCategory, createCategory, updateCategory, deleteCategory } from '../controllers/categories';
import { auth, requireRole } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { createCategorySchema, updateCategorySchema } from '../validation/schemas';

const router = Router();

// Rutas públicas
router.get('/', getCategories);
router.get('/:id', getCategory);

// Rutas protegidas - solo admin
router.post('/',
  auth,
  requireRole(['ADMIN']),
  createCategorySchema,
  validateRequest,
  createCategory
);

router.put('/:id',
  auth,
  requireRole(['ADMIN']),
  updateCategorySchema,
  validateRequest,
  updateCategory
);

router.delete('/:id',
  auth,
  requireRole(['ADMIN']),
  deleteCategory
);

export default router;