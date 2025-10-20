import { Request, Response } from 'express';
import { ProductService } from '../services/product.service';
import { validationResult } from 'express-validator';
import { AppError } from '../utils/response';
import { upload } from '../middleware/upload';

const productService = new ProductService();

export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await productService.findAll({
      where: req.query.categoryId ? { categoryId: req.query.categoryId as string } : undefined,
      orderBy: { createdAt: 'desc' },
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener productos' });
  }
};

export const getProduct = async (req: Request, res: Response) => {
  try {
    const product = await productService.findById(req.params.id);
    if (!product) {
      throw new AppError('Producto no encontrado', 404);
    }
    res.json(product);
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error al obtener el producto' });
    }
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Datos de validación incorrectos', 400);
    }

    // Manejar la subida de imagen
    upload.single('image')(req, res, async (err) => {
      if (err) {
        throw new AppError('Error al subir la imagen', 400);
      }

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      const product = await productService.create({
        ...req.body,
        imageUrl,
        price: parseFloat(req.body.price),
      });

      res.status(201).json(product);
    });
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error al crear el producto' });
    }
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Datos de validación incorrectos', 400);
    }

    const product = await productService.update(req.params.id, {
      ...req.body,
      price: req.body.price ? parseFloat(req.body.price) : undefined,
    });

    res.json(product);
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error al actualizar el producto' });
    }
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    await productService.delete(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar el producto' });
  }
};