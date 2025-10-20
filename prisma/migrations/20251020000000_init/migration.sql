CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Crear enumeración para roles
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- Tabla de usuarios
CREATE TABLE "User" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" TEXT UNIQUE NOT NULL,
  "password" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "role" "Role" NOT NULL DEFAULT 'USER',
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de categorías
CREATE TABLE "Category" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "slug" TEXT UNIQUE NOT NULL,
  "description" TEXT,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de productos
CREATE TABLE "Product" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "description" TEXT,
  "price" DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  "imageUrl" TEXT,
  "inStock" BOOLEAN NOT NULL DEFAULT true,
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "categoryId" UUID NOT NULL REFERENCES "Category"("id") ON DELETE RESTRICT,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices
CREATE INDEX "category_slug_idx" ON "Category"("slug");
CREATE INDEX "product_category_id_idx" ON "Product"("categoryId");
CREATE INDEX "product_featured_idx" ON "Product"("featured") WHERE featured = true;

-- Trigger para actualizar updatedAt
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_user_updated_at
    BEFORE UPDATE ON "User"
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_category_updated_at
    BEFORE UPDATE ON "Category"
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_product_updated_at
    BEFORE UPDATE ON "Product"
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

-- Insertar un usuario admin por defecto
INSERT INTO "User" ("email", "password", "name", "role")
VALUES ('admin@example.com', crypt('admin123', gen_salt('bf')), 'Administrador', 'ADMIN')
ON CONFLICT DO NOTHING;

-- Insertar categorías base
INSERT INTO "Category" ("name", "slug", "description")
VALUES 
  ('Pasteles de Ocasión', 'pasteles', 'Creaciones únicas para tus momentos especiales'),
  ('Postres Artesanales', 'postres', 'Una experiencia única de sabores y texturas'),
  ('Dulces Especiales', 'dulces', 'Selección exquisita de dulces artesanales')
ON CONFLICT (slug) DO NOTHING;