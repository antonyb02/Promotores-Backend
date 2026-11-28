/*
  Warnings:

  - You are about to drop the column `creadoPorVendedorId` on the `Lista` table. All the data in the column will be lost.
  - Added the required column `vendedorId` to the `Lista` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Lista" DROP CONSTRAINT "Lista_creadoPorVendedorId_fkey";

-- DropIndex
DROP INDEX "Lista_creadoPorVendedorId_createdAt_idx";

-- AlterTable
ALTER TABLE "Lista" DROP COLUMN "creadoPorVendedorId",
ADD COLUMN     "vendedorId" INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX "Lista_vendedorId_createdAt_idx" ON "Lista"("vendedorId", "createdAt");

-- AddForeignKey
ALTER TABLE "Lista" ADD CONSTRAINT "Lista_vendedorId_fkey" FOREIGN KEY ("vendedorId") REFERENCES "Vendedor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
