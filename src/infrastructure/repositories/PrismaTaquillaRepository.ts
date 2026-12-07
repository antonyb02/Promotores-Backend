import { Estatus, Prisma } from "@prisma/client";
import { BcryptAdapter } from "../../config/plugins/bcrypt.plugin";
import { PrismaEnumMapper } from "../../mappers/PrismaEnumMapper";
import { prisma } from "../database/prisma";
import { CustomError } from "../../domain/errors/custom.error";
import { CreateTaquillaDto } from "../../domain/dtos/taquillas/create-taquilla.dto";
import { FilterTaquillaDto } from "../../domain/dtos/taquillas/filter-taquilla.dto";
import { ModifyTaquillaDto } from "../../domain/dtos/taquillas/modify-taquilla.dto";
const TAQUILLA_SELECT_SEGURO = {
  id: true,
  nombreTaquilla: true,
  usuario: true,
  estatus: true,
  createdAt: true,
  updatedAt: true,
};

export class PrismaTaquillaRepository {
  public async crear(dto: CreateTaquillaDto) {
    const { nombreTaquilla, password, usuario, creadoPorId } = dto;

    const usuarioCreador = await prisma.usuario.findFirst({
      where: {
        id: creadoPorId,
        deletedAt: null,
      },
    });
    if (!usuarioCreador)
      throw CustomError.badRequest(
        "Debes estar loggeado con un usuario valido para poder crear una taquilla",
      );
    const existe = await prisma.taquilla.findFirst({
      where: {
        deletedAt: null,
        OR: [
          { nombreTaquilla: { equals: nombreTaquilla, mode: "insensitive" } },
          { usuario: usuario },
        ],
      },
    });
    if (existe)
      throw CustomError.badRequest(
        "El nombre de la taquilla o nombre de usuario ya está en uso por otra taquilla",
      );

    const passwordEncriptada = BcryptAdapter.hash(password);

    return await prisma.taquilla.create({
      data: {
        password: passwordEncriptada,
        usuario,
        creadoPorId: creadoPorId,
        nombreTaquilla: nombreTaquilla,
      },
      select: TAQUILLA_SELECT_SEGURO,
    });
  }
  public async obtenerPorId(id: number) {
    return await prisma.taquilla.findUnique({
      where: { id, deletedAt: null },
      select: TAQUILLA_SELECT_SEGURO,
    });
  }
  public async deleteById(id: number) {
    const existe = await prisma.taquilla.findUnique({
      where: { id: id, deletedAt: null },
    });

    if (!existe)
      throw CustomError.notFound(`Taquilla con Id ${id} no encontrado`);
    return await prisma.taquilla.update({
      where: { deletedAt: null, id },
      select: TAQUILLA_SELECT_SEGURO,
      data: {
        deletedAt: new Date(),
        usuario: `${existe.usuario}_DELETED_${Date.now()}`,
      },
    });
  }

  public async obtenerTodos(dto: FilterTaquillaDto) {
    const where: Prisma.TaquillaWhereInput = {};

    const { page, limit, estatus, nombreTaquilla, usuario } = dto;

    if (nombreTaquilla !== undefined)
      where.nombreTaquilla = { contains: nombreTaquilla, mode: "insensitive" };
    if (usuario !== undefined)
      where.usuario = { contains: usuario, mode: "insensitive" };

    if (estatus) where.estatus = PrismaEnumMapper.toEstatusUsuario(estatus);

    const [total, taquillas] = await Promise.all([
      prisma.taquilla.count({
        where: { ...where, deletedAt: null },
      }),

      prisma.taquilla.findMany({
        where: { ...where, deletedAt: null },
        select: TAQUILLA_SELECT_SEGURO,
        orderBy: { id: "asc" },
        skip: limit * (page - 1),
        take: limit,
      }),
    ]);
    return {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      taquillas,
    };
  }
  public async actualizar(dto: ModifyTaquillaDto) {
    const { id, estatus, nombreTaquilla, password, usuario } = dto;
    const existe = await prisma.taquilla.findUnique({
      where: { id: id, deletedAt: null },
    });

    if (!existe)
      throw CustomError.notFound(`Taquilla con Id ${id} no encontrado`);
    if (nombreTaquilla || usuario) {
      const duplicado = await prisma.taquilla.findFirst({
        where: {
          id: { not: id },
          deletedAt: null,
          OR: [
            ...(nombreTaquilla
              ? [
                  {
                    nombreTaquilla: {
                      equals: nombreTaquilla,
                      mode: "insensitive" as const,
                    },
                  },
                ]
              : []),
            ...(usuario ? [{ usuario }] : []),
          ],
        },
      });

      if (duplicado) {
        throw CustomError.badRequest(
          "El nombre de la taquilla o nombre de usuario ya está en uso por otra taquilla",
        );
      }
    }
    const data: Prisma.TaquillaUpdateInput = {};
    if (nombreTaquilla !== undefined) data.nombreTaquilla = nombreTaquilla;
    if (usuario !== undefined) data.usuario = usuario;
    if (password !== undefined) data.password = BcryptAdapter.hash(password);

    if (estatus !== undefined)
      data.estatus = PrismaEnumMapper.toEstatusUsuario(estatus);

    return await prisma.taquilla.update({
      where: { id: id, deletedAt: null },
      data,
      select: TAQUILLA_SELECT_SEGURO,
    });
  }
  public async cambiarEstatus(id: number, nuevoEstatus: Estatus) {
    const existe = await prisma.taquilla.findUnique({
      where: { id, deletedAt: null },
    });

    if (!existe) {
      throw CustomError.notFound(`Taquilla con Id ${id} no encontrado`);
    }

    return await prisma.taquilla.update({
      where: { id },
      data: { estatus: PrismaEnumMapper.toEstatusUsuario(nuevoEstatus) },
      select: TAQUILLA_SELECT_SEGURO,
    });
  }

  public async obtenerParaLogin(identificador: string) {
    return await prisma.taquilla.findFirst({
      where: {
        deletedAt: null,
        usuario: identificador.trim().toLowerCase(),
      },
      select: {
        ...TAQUILLA_SELECT_SEGURO,
        password: true,
      },
    });
  }
}
