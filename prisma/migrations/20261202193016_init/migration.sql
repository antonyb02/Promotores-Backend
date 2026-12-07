/*
  Warnings:

  - Added the required column `titulo` to the `Lista` table without a default value. This is not possible if the table is not empty.
  - Added the required column `telefono` to the `Vendedor` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Lista" ADD COLUMN     "titulo" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Vendedor" ADD COLUMN     "telefono" INTEGER NOT NULL;
