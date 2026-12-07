import { Estatus, Prisma } from "@prisma/client";
import { PrismaEnumMapper } from "../../mappers/PrismaEnumMapper";
import { prisma } from "../database/prisma";
import { CustomError } from "../../domain/errors/custom.error";
import { CreateSorteoDto } from "../../domain/dtos/sorteos/create-sorteo.dto";
import { FilterSorteoDto } from "../../domain/dtos/sorteos/filter-sorteo.dto";
import { ModifySorteoDto } from "../../domain/dtos/sorteos/modify-sorteo.dto";

const SORTEO_SELECT_SEGURO = {
  id: true,
  nombreSorteo: true,
  estatus: true,
  createdAt: true,
  updatedAt: true,
  horaSorteo: true,
  diasDisponibles: true,
};

export class PrismaSorteoRepository {
  public async crear(dto: CreateSorteoDto) {
    const { creadoPorId, horaSorteo, nombreSorteo, diasDisponibles } = dto;

    if (creadoPorId) {
      const usuarioCreador = await prisma.usuario.findFirst({
        where: {
          id: creadoPorId,
          deletedAt: null,
          estatus: "ACTIVO",
        },
      });
      if (!usuarioCreador)
        throw CustomError.badRequest(
          "Debes estar loggeado con un usuario valido para poder crear un Sorteo",
        );
    }
    const existe = await prisma.sorteo.findFirst({
      where: {
        deletedAt: null,
        nombreSorteo: { equals: nombreSorteo, mode: "insensitive" },
        horaSorteo,
      },
    });
    if (existe)
      throw CustomError.badRequest(
        "El nombre del sorteo con es hora ya esta creado",
      );

    return await prisma.sorteo.create({
      data: {
        horaSorteo,
        nombreSorteo,
        creadoPorId,
        diasDisponibles,
      },
      select: SORTEO_SELECT_SEGURO,
    });
  }
  public async obtenerPorId(id: number) {
    return await prisma.sorteo.findUnique({
      where: { id, deletedAt: null },
      select: SORTEO_SELECT_SEGURO,
    });
  }
  public async deleteById(id: number) {
    const existe = await prisma.sorteo.findUnique({
      where: { id: id, deletedAt: null },
      select: SORTEO_SELECT_SEGURO,
    });

    if (!existe)
      throw CustomError.notFound(`Sorteo con Id ${id} no encontrado`);
    return await prisma.sorteo.update({
      where: { deletedAt: null, id },
      data: {
        deletedAt: new Date(),
        nombreSorteo: `${existe.nombreSorteo}_DELETED_${Date.now()}`,
      },
      select: SORTEO_SELECT_SEGURO,
    });
  }

  public async obtenerTodos(dto: FilterSorteoDto) {
    const where: Prisma.SorteoWhereInput = {};
    const { page, limit, estatus, creadoPorId, horaSorteo, nombreSorteo } = dto;

    if (nombreSorteo !== undefined)
      where.nombreSorteo = { contains: nombreSorteo, mode: "insensitive" };
    if (horaSorteo !== undefined)
      where.horaSorteo = { contains: horaSorteo, mode: "insensitive" };

    if (estatus) where.estatus = PrismaEnumMapper.toEstatusUsuario(estatus);
    if (creadoPorId) where.creadoPorId = creadoPorId;

    const [total, sorteos] = await Promise.all([
      prisma.sorteo.count({
        where: { ...where, deletedAt: null },
      }),

      prisma.sorteo.findMany({
        where: { ...where, deletedAt: null },
        orderBy: { id: "asc" },
        skip: limit * (page - 1),
        take: limit,
        select: SORTEO_SELECT_SEGURO,
      }),
    ]);
    return {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      sorteos,
    };
  }
  public async actualizar(dto: ModifySorteoDto) {
    const { id, estatus, horaSorteo, nombreSorteo, diasDisponibles } = dto;
    const existe = await prisma.sorteo.findUnique({
      where: { id: id, deletedAt: null },
    });

    if (!existe)
      throw CustomError.notFound(`Sorteo con Id ${id} no encontrado`);
    if (horaSorteo !== undefined || nombreSorteo !== undefined) {
      const nombreFinal = nombreSorteo ?? existe.nombreSorteo;
      const horaFinal = horaSorteo ?? existe.horaSorteo;

      const duplicado = await prisma.sorteo.findFirst({
        where: {
          id: { not: id },
          deletedAt: null,
          nombreSorteo: { equals: nombreFinal, mode: "insensitive" },
          horaSorteo: horaFinal,
        },
      });

      if (duplicado) {
        throw CustomError.badRequest(
          `El sorteo ${nombreFinal} en la hora ${horaFinal} ya está en uso por otro Sorteo`,
        );
      }
    }
    const data: Prisma.SorteoUpdateInput = {};
    if (nombreSorteo !== undefined) data.nombreSorteo = nombreSorteo;
    if (horaSorteo !== undefined) data.horaSorteo = horaSorteo;

    if (estatus !== undefined)
      data.estatus = PrismaEnumMapper.toEstatusUsuario(estatus);

    if (diasDisponibles !== undefined) data.diasDisponibles = diasDisponibles;

    return await prisma.sorteo.update({
      where: { id: id, deletedAt: null },
      data,
      select: SORTEO_SELECT_SEGURO,
    });
  }
  public async cambiarEstatus(id: number, nuevoEstatus: Estatus) {
    const existe = await prisma.sorteo.findUnique({
      where: { id, deletedAt: null },
    });

    if (!existe) {
      throw CustomError.notFound(`Sorteo con Id ${id} no encontrado`);
    }

    return await prisma.sorteo.update({
      where: { id },
      data: { estatus: PrismaEnumMapper.toEstatusUsuario(nuevoEstatus) },
      select: SORTEO_SELECT_SEGURO,
    });
  }
}
