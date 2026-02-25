-- AlterTable: User - rename nome to name
ALTER TABLE "User" RENAME COLUMN "nome" TO "name";

-- AlterTable: Order - rename nome to name, endereco to address, pagamento to payment
ALTER TABLE "Order" RENAME COLUMN "nome" TO "name";
ALTER TABLE "Order" RENAME COLUMN "endereco" TO "address";
ALTER TABLE "Order" RENAME COLUMN "pagamento" TO "payment";
