/*
  Warnings:

  - Added the required column `letra` to the `Lista` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "LetraLista" AS ENUM ('A', 'B', 'C');

-- AlterTable
ALTER TABLE "Lista" ADD COLUMN     "letra" "LetraLista" NOT NULL;
