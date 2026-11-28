/*
  Warnings:

  - The `estatus` column on the `Usuario` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "Estatus" AS ENUM ('ACTIVO', 'INACTIVO', 'SUSPENDIDO');

-- CreateEnum
CREATE TYPE "TipoCedula" AS ENUM ('V', 'E');

-- CreateEnum
CREATE TYPE "EstatusLista" AS ENUM ('ACTIVO', 'NULO');

-- AlterTable
ALTER TABLE "Usuario" DROP COLUMN "estatus",
ADD COLUMN     "estatus" "Estatus" NOT NULL DEFAULT 'ACTIVO';

-- DropEnum
DROP TYPE "EstatusUsuario";

-- CreateTable
CREATE TABLE "Vendedor" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "cedula" DECIMAL(14,2) NOT NULL,
    "tipoCedula" "TipoCedula" NOT NULL DEFAULT 'V',
    "estatus" "Estatus" NOT NULL DEFAULT 'ACTIVO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "creadoPorUsuarioId" INTEGER,
    "creadoPorTaquillaId" INTEGER,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Vendedor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Taquilla" (
    "id" SERIAL NOT NULL,
    "nombreTaquilla" TEXT NOT NULL,
    "usuario" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "estatus" "Estatus" NOT NULL DEFAULT 'ACTIVO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "creadoPorId" INTEGER NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Taquilla_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sorteo" (
    "id" SERIAL NOT NULL,
    "nombreSorteo" TEXT NOT NULL,
    "horaSorteo" TEXT NOT NULL,
    "estatus" "Estatus" NOT NULL DEFAULT 'ACTIVO',
    "creadoPorId" INTEGER NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Sorteo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lista" (
    "id" SERIAL NOT NULL,
    "monto" DECIMAL(14,2) NOT NULL,
    "moneda" "Moneda" NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estatus" "EstatusLista" NOT NULL,
    "sorteoId" INTEGER NOT NULL,
    "creadoPorTaquillaId" INTEGER NOT NULL,

    CONSTRAINT "Lista_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Taquilla_usuario_key" ON "Taquilla"("usuario");

-- CreateIndex
CREATE UNIQUE INDEX "Sorteo_nombreSorteo_horaSorteo_key" ON "Sorteo"("nombreSorteo", "horaSorteo");

-- AddForeignKey
ALTER TABLE "Vendedor" ADD CONSTRAINT "Vendedor_creadoPorUsuarioId_fkey" FOREIGN KEY ("creadoPorUsuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vendedor" ADD CONSTRAINT "Vendedor_creadoPorTaquillaId_fkey" FOREIGN KEY ("creadoPorTaquillaId") REFERENCES "Taquilla"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Taquilla" ADD CONSTRAINT "Taquilla_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sorteo" ADD CONSTRAINT "Sorteo_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lista" ADD CONSTRAINT "Lista_sorteoId_fkey" FOREIGN KEY ("sorteoId") REFERENCES "Sorteo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lista" ADD CONSTRAINT "Lista_creadoPorTaquillaId_fkey" FOREIGN KEY ("creadoPorTaquillaId") REFERENCES "Taquilla"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
