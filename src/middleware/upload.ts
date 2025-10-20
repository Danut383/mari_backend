import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import { mkdir } from 'fs/promises';

// Configurar el almacenamiento
const storage = multer.diskStorage({
  destination: async function(req, file, cb) {
    const uploadDir = path.join(process.cwd(), 'uploads');
    try {
      await mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error as Error, uploadDir);
    }
  },
  filename: async function(req, file, cb) {
    try {
      const { v4: uuidv4 } = await import('uuid');
      const uniqueSuffix = uuidv4();
      cb(null, uniqueSuffix + path.extname(file.originalname));
    } catch (error) {
      cb(error as Error, '');
    }
  }
});

// Filtro para archivos
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('El archivo debe ser una imagen'));
  }
};

// Configurar multer
export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  }
});