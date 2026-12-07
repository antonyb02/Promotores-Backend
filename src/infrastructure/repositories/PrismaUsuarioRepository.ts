import { Estatus, Prisma } from "@prisma/client";
import { BcryptAdapter } from "../../config/plugins/bcrypt.plugin";
import { CreateUsuarioDto } from "../../domain/dtos/usuarios/create-usuario.dto";
import { PrismaEnumMapper } from "../../mappers/PrismaEnumMapper";
import { prisma } from "../database/prisma";
import { WhereUsuariosInterface } from "./interfaces/usuarios.interface";
import { ModifyUsuarioDto } from "../../domain/dtos/usuarios/modify-usuario.dto";
import { CustomError } from "../../domain/errors/custom.error";
import { FilterUsuarioDto } from "../../domain/dtos/usuarios/filter-usuario.dto";
const USUARIO_SELECT_SEGURO = {
  id: true,
  nombre: true,
  apellido: true,
  correo: true,
  usuario: true,
  rol: true,
  permisos: true,
  estatus: true,
  createdAt: true,
  updatedAt: true,
};

export class PrismaUsuarioRepository {
  public async crear(dto: CreateUsuarioDto) {
    const {
      apellido,
      correo,
      nombre,
      password,
      permisos,
      rol,
      usuario,
      creadoPorId,
    } = dto;

    if (creadoPorId !== undefined) {
      const usuarioCreador = await prisma.usuario.findFirst({
        where: {
          id: creadoPorId,
          deletedAt: null,
        },
      });
      if (!usuarioCreador || usuarioCreador.estatus !== "ACTIVO")
        throw CustomError.badRequest(
          "EL usuario que esta intentando crear no coincide con ninguno en los registros",
        );
    }
    const existe = await prisma.usuario.findFirst({
      where: {
        deletedAt: null,
        OR: [{ correo: correo }, { usuario: usuario }],
      },
    });
    if (existe)
      throw CustomError.badRequest(
        "El correo o nombre de usuario ya está en uso por otro usuario",
      );

    const passwordEncriptada = BcryptAdapter.hash(password);

    return await prisma.usuario.create({
      data: {
        apellido,
        correo,
        nombre,
        password: passwordEncriptada,
        usuario,
        rol: PrismaEnumMapper.toRolUsuario(rol),
        permisos,
        creadoPorId: creadoPorId ?? null,
      },
      select: USUARIO_SELECT_SEGURO,
    });
  }
  public async obtenerPorId(id: number) {
    return await prisma.usuario.findUnique({
      where: { id, deletedAt: null },
      select: USUARIO_SELECT_SEGURO,
    });
  }
  public async deleteById(id: number) {
    const existe = await prisma.usuario.findUnique({
      where: { id: id, deletedAt: null },
    });

    if (!existe)
      throw CustomError.notFound(`Usuario con Id ${id} no encontrado`);
    return await prisma.usuario.update({
      where: { deletedAt: null, id },
      select: USUARIO_SELECT_SEGURO,
      data: {
        deletedAt: new Date(),
        usuario: `${existe.usuario}_DELETED_${Date.now()}`,
        correo: `${existe.correo}_DELETED_${Date.now()}`,
      },
    });
  }

  public async obtenerTodos(filtros: FilterUsuarioDto) {
    const where: Prisma.UsuarioWhereInput = {};

    const { page = 1, limit = 10 } = filtros;
    if (filtros.nombre)
      where.nombre = { contains: filtros.nombre, mode: "insensitive" };
    if (filtros.apellido)
      where.apellido = { contains: filtros.apellido, mode: "insensitive" };
    if (filtros.correo)
      where.correo = { contains: filtros.correo, mode: "insensitive" };
    if (filtros.usuario)
      where.usuario = { contains: filtros.usuario, mode: "insensitive" };
    if (filtros.rol) where.rol = PrismaEnumMapper.toRolUsuario(filtros.rol);
    if (filtros.estatus)
      where.estatus = PrismaEnumMapper.toEstatusUsuario(filtros.estatus);
    if (filtros.permisos) where.permisos = { hasSome: filtros.permisos };

    const [total, usuarios] = await Promise.all([
      prisma.usuario.count({
        where: { ...where, deletedAt: null },
      }),

      prisma.usuario.findMany({
        where: { ...where, deletedAt: null },
        select: USUARIO_SELECT_SEGURO,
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
      usuarios,
    };
  }
  public async actualizar(dto: ModifyUsuarioDto) {
    const usuarioExiste = await prisma.usuario.findUnique({
      where: { id: dto.id, deletedAt: null },
    });

    if (!usuarioExiste)
      throw CustomError.notFound(`Usuario con Id ${dto.id} no encontrado`);
    if (dto.correo || dto.usuario) {
      const duplicado = await prisma.usuario.findFirst({
        where: {
          AND: [
            { id: { not: dto.id }, deletedAt: null },
            {
              OR: [
                ...(dto.correo ? [{ correo: dto.correo }] : []),
                ...(dto.usuario ? [{ usuario: dto.usuario }] : []),
              ],
            },
          ],
        },
      });

      if (duplicado) {
        throw CustomError.badRequest(
          "El correo o nombre de usuario ya está en uso por otro usuario",
        );
      }
    }
    const data: Prisma.UsuarioUpdateInput = {};
    if (dto.nombre !== undefined) data.nombre = dto.nombre;
    if (dto.apellido !== undefined) data.apellido = dto.apellido;
    if (dto.correo !== undefined) data.correo = dto.correo;
    if (dto.usuario !== undefined) data.usuario = dto.usuario;
    if (dto.password !== undefined)
      data.password = BcryptAdapter.hash(dto.password);
    if (dto.rol !== undefined)
      data.rol = PrismaEnumMapper.toRolUsuario(dto.rol);
    if (dto.estatus !== undefined)
      data.estatus = PrismaEnumMapper.toEstatusUsuario(dto.estatus);
    if (dto.permisos !== undefined) data.permisos = dto.permisos;

    return await prisma.usuario.update({
      where: { id: dto.id, deletedAt: null },
      data,
      select: USUARIO_SELECT_SEGURO,
    });
  }
  public async cambiarEstatus(id: number, nuevoEstatus: Estatus) {
    const usuarioExiste = await prisma.usuario.findUnique({
      where: { id, deletedAt: null },
    });

    if (!usuarioExiste) {
      throw CustomError.notFound(`Usuario con Id ${id} no encontrado`);
    }

    return await prisma.usuario.update({
      where: { id },
      data: { estatus: PrismaEnumMapper.toEstatusUsuario(nuevoEstatus) },
      select: USUARIO_SELECT_SEGURO,
    });
  }

  public async obtenerParaLogin(identificador: string) {
    const cleanId = identificador.toLowerCase().trim();
    return await prisma.usuario.findFirst({
      where: {
        deletedAt: null,
        OR: [{ usuario: cleanId }, { correo: cleanId }],
      },
      // Aquí NO usamos USUARIO_SELECT_SEGURO porque necesitamos el hash para comparar
      select: {
        ...USUARIO_SELECT_SEGURO,
        password: true,
      },
    });
  }
}
