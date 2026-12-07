import { Estatus, Prisma, TipoCedula } from "@prisma/client";
import { PrismaEnumMapper } from "../../mappers/PrismaEnumMapper";
import { prisma } from "../database/prisma";
import { CustomError } from "../../domain/errors/custom.error";
import { CreateVendedorDto } from "../../domain/dtos/vendedores/create-vendedor.dto";
import { FilterVendedorDto } from "../../domain/dtos/vendedores/filter-vendedor.dto";
import { ModifyVendedorDto } from "../../domain/dtos/vendedores/modify-vendedor.dto";
import { TiposCedula } from "../../interfaces/generales";
const VENDEDOR_SELECT_SEGURO = {
  id: true,
  nombre: true,
  estatus: true,
  createdAt: true,
  cedula: true,
  tipoCedula: true,
  updatedAt: true,
  telefono: true,
};

export class PrismaVendedorRepository {
  public async crear(dto: CreateVendedorDto) {
    const {
      cedula,
      nombre,
      tipoCedula,
      telefono,
      creadoPorTaquillaId,
      creadoPorUsuarioId,
    } = dto;

    if (creadoPorTaquillaId) {
      const usuarioCreador = await prisma.taquilla.findFirst({
        where: {
          id: creadoPorTaquillaId,
          deletedAt: null,
          estatus: "ACTIVO",
        },
      });
      if (!usuarioCreador)
        throw CustomError.badRequest(
          "Debes estar loggeado con un usuario valido para poder crear un vendedor",
        );
    }
    if (creadoPorUsuarioId) {
      const usuarioCreador = await prisma.usuario.findFirst({
        where: {
          id: creadoPorUsuarioId,
          deletedAt: null,
          estatus: "ACTIVO",
        },
      });
      if (!usuarioCreador)
        throw CustomError.badRequest(
          "Debes estar loggeado con un usuario valido para poder crear un vendedor",
        );
    }
    const existe = await prisma.vendedor.findFirst({
      where: {
        deletedAt: null,
        cedula: { equals: cedula, mode: "insensitive" },
        tipoCedula,
      },
    });
    if (existe)
      throw CustomError.badRequest(
        "El nombre del vendedor o la cedula ya está en uso por otro vendedor",
      );

    let data: Prisma.VendedorUncheckedCreateInput = {
      nombre,
      cedula,
      tipoCedula,
      telefono,
    };
    if (creadoPorTaquillaId) {
      data.creadoPorTaquillaId = creadoPorTaquillaId;
    }
    if (creadoPorUsuarioId) {
      data.creadoPorUsuarioId = creadoPorUsuarioId;
    }

    return await prisma.vendedor.create({
      data,
      select: VENDEDOR_SELECT_SEGURO,
    });
  }
  public async obtenerPorId(id: number) {
    return await prisma.vendedor.findUnique({
      where: { id, deletedAt: null },
      select: VENDEDOR_SELECT_SEGURO,
    });
  }
  public async obtenerPorCedula(cedula: string, tipoCedula: TipoCedula) {
    return await prisma.vendedor.findFirst({
      where: {
        cedula: cedula,
        tipoCedula: tipoCedula,
        deletedAt: null,
      },
      select: VENDEDOR_SELECT_SEGURO,
    });
  }
  public async deleteById(id: number) {
    const existe = await prisma.vendedor.findUnique({
      where: { id: id, deletedAt: null },
      select: VENDEDOR_SELECT_SEGURO,
    });

    if (!existe)
      throw CustomError.notFound(`Vendedor con Id ${id} no encontrado`);
    return await prisma.vendedor.update({
      where: { deletedAt: null, id },
      data: {
        deletedAt: new Date(),
        cedula: `${existe.cedula}_DELETED_${Date.now()}`,
      },
      select: VENDEDOR_SELECT_SEGURO,
    });
  }

  public async obtenerTodos(dto: FilterVendedorDto) {
    const where: Prisma.VendedorWhereInput = {};
    const {
      page,
      limit,
      estatus,
      cedula,
      creadoPorTaquillaId,
      creadoPorUsuarioId,
      nombre,
      tipoCedula,
      telefono,
    } = dto;

    if (nombre !== undefined)
      where.nombre = { contains: nombre, mode: "insensitive" };
    if (cedula !== undefined)
      where.cedula = { contains: cedula, mode: "insensitive" };
    if (telefono !== undefined)
      where.telefono = { contains: telefono, mode: "insensitive" };

    if (estatus) where.estatus = PrismaEnumMapper.toEstatusUsuario(estatus);
    if (tipoCedula)
      where.tipoCedula = PrismaEnumMapper.toTipoCedula(tipoCedula);
    if (creadoPorTaquillaId) where.creadoPorTaquillaId = creadoPorTaquillaId;
    if (creadoPorUsuarioId) where.creadoPorUsuarioId = creadoPorUsuarioId;

    const [total, vendedores] = await Promise.all([
      prisma.vendedor.count({
        where: { ...where, deletedAt: null },
      }),

      prisma.vendedor.findMany({
        where: { ...where, deletedAt: null },
        orderBy: { id: "asc" },
        skip: limit * (page - 1),
        take: limit,
        select: VENDEDOR_SELECT_SEGURO,
      }),
    ]);
    return {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      vendedores,
    };
  }
  public async actualizar(dto: ModifyVendedorDto) {
    const { id, estatus, cedula, nombre, tipoCedula, telefono } = dto;
    const existe = await prisma.vendedor.findUnique({
      where: { id: id, deletedAt: null },
    });

    if (!existe)
      throw CustomError.notFound(`Vendedor con Id ${id} no encontrado`);
    if (cedula !== undefined || tipoCedula !== undefined) {
      const cedulaFinal = cedula ?? existe.cedula;
      const tipoCedulaFinal = tipoCedula
        ? PrismaEnumMapper.toTipoCedula(tipoCedula)
        : existe.tipoCedula;

      const duplicado = await prisma.vendedor.findFirst({
        where: {
          id: { not: id },
          deletedAt: null,
          cedula: cedulaFinal,
          tipoCedula: tipoCedulaFinal,
        },
      });

      if (duplicado) {
        throw CustomError.badRequest(
          `La cédula ${tipoCedulaFinal}-${cedulaFinal} ya está en uso por otro vendedor`,
        );
      }
    }
    const data: Prisma.VendedorUpdateInput = {};
    if (nombre !== undefined) data.nombre = nombre;
    if (cedula !== undefined) data.cedula = cedula;
    if (telefono !== undefined) data.telefono = telefono;

    if (estatus !== undefined)
      data.estatus = PrismaEnumMapper.toEstatusUsuario(estatus);
    if (tipoCedula !== undefined)
      data.tipoCedula = PrismaEnumMapper.toTipoCedula(tipoCedula);

    return await prisma.vendedor.update({
      where: { id: id, deletedAt: null },
      data,
      select: VENDEDOR_SELECT_SEGURO,
    });
  }
  public async cambiarEstatus(id: number, nuevoEstatus: Estatus) {
    const existe = await prisma.vendedor.findUnique({
      where: { id, deletedAt: null },
    });

    if (!existe) {
      throw CustomError.notFound(`Vendedor con Id ${id} no encontrado`);
    }

    return await prisma.vendedor.update({
      where: { id },
      data: { estatus: PrismaEnumMapper.toEstatusUsuario(nuevoEstatus) },
      select: VENDEDOR_SELECT_SEGURO,
    });
  }
}
