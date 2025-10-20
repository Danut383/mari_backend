import { Router } from 'express';
import { getProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../controllers/products';
import { auth, requireRole } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { createProductSchema, updateProductSchema } from '../validation/schemas';
import { upload } from '../middleware/upload';

const router = Router();

// Rutas públicas
router.get('/', getProducts);
router.get('/:id', getProduct);

// Rutas protegidas - solo admin
router.post('/',
  auth,
  requireRole(['ADMIN']),
  upload.single('image'),
  createProductSchema,
  validateRequest,
  createProduct
);

router.put('/:id',
  auth,
  requireRole(['ADMIN']),
  updateProductSchema,
  validateRequest,
  updateProduct
);

router.delete('/:id',
  auth,
  requireRole(['ADMIN']),
  deleteProduct
);

export default router;