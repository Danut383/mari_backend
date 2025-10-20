import { Request, Response } from 'express';
import { CategoryService } from '../services/category.service';
import { validationResult } from 'express-validator';
import { AppError } from '../utils/response';

const categoryService = new CategoryService();

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await categoryService.findAll({
      orderBy: { name: 'asc' },
      include: { products: true },
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener categorías' });
  }
};

export const getCategory = async (req: Request, res: Response) => {
  try {
    const category = await categoryService.findById(req.params.id);
    if (!category) {
      throw new AppError('Categoría no encontrada', 404);
    }
    res.json(category);
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error al obtener la categoría' });
    }
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Datos de validación incorrectos', 400);
    }

    const category = await categoryService.create({
      name: req.body.name,
      slug: req.body.slug || req.body.name.toLowerCase().replace(/\s+/g, '-'),
      description: req.body.description,
    });

    res.status(201).json(category);
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error al crear la categoría' });
    }
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Datos de validación incorrectos', 400);
    }

    const category = await categoryService.update(req.params.id, {
      name: req.body.name,
      slug: req.body.slug,
      description: req.body.description,
    });

    res.json(category);
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error al actualizar la categoría' });
    }
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    await categoryService.delete(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar la categoría' });
  }
};