-- AlterTable: Add productName to OrderItem (for existing rows, use fallback)
ALTER TABLE "OrderItem" ADD COLUMN "productName" TEXT NOT NULL DEFAULT 'Produto';
