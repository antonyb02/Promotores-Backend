/*
  Warnings:

  - You are about to drop the column `fecha` on the `Lista` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[cedula,tipoCedula]` on the table `Vendedor` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `creadoPorVendedorId` to the `Lista` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Lista` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Sorteo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Taquilla` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Usuario` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Vendedor` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Lista" DROP COLUMN "fecha",
ADD COLUMN     "creadoPorVendedorId" INTEGER NOT NULL,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "estatus" SET DEFAULT 'ACTIVO';

-- AlterTable
ALTER TABLE "Sorteo" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Taquilla" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Vendedor" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "cedula" SET DATA TYPE TEXT;

-- CreateIndex
CREATE INDEX "Lista_createdAt_idx" ON "Lista"("createdAt");

-- CreateIndex
CREATE INDEX "Lista_sorteoId_createdAt_idx" ON "Lista"("sorteoId", "createdAt");

-- CreateIndex
CREATE INDEX "Lista_creadoPorTaquillaId_createdAt_idx" ON "Lista"("creadoPorTaquillaId", "createdAt");

-- CreateIndex
CREATE INDEX "Lista_creadoPorVendedorId_createdAt_idx" ON "Lista"("creadoPorVendedorId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Vendedor_cedula_tipoCedula_key" ON "Vendedor"("cedula", "tipoCedula");

-- AddForeignKey
ALTER TABLE "Lista" ADD CONSTRAINT "Lista_creadoPorVendedorId_fkey" FOREIGN KEY ("creadoPorVendedorId") REFERENCES "Vendedor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
