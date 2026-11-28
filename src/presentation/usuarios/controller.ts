import { Request, Response } from "express";
import { CreateUsuarioDto } from "../../domain/dtos/usuarios/create-usuario.dto";
import { PrismaUsuarioRepository } from "../../infrastructure/repositories/PrismaUsuarioRepository";
import { CustomError } from "../../domain/errors/custom.error";
import { ModifyUsuarioDto } from "../../domain/dtos/usuarios/modify-usuario.dto";
import { PaginationDto } from "../../domain/dtos/share/pagination.dto";
import { BaseController } from "../shared/base.controller";
import { FilterUsuarioDto } from "../../domain/dtos/usuarios/filter-usuario.dto";

export class UsuariosController extends BaseController {
  constructor(private readonly usuarioRepository: PrismaUsuarioRepository) {
    super();
  }

  public crearUsuario = (req: Request, res: Response) => {
    const [error, createUsuarioDto] = CreateUsuarioDto.create({
      ...(req.body || {}),
      creadoPorId: req.usuarioAuth?.id,
    });
    if (error) return this.handleError(CustomError.badRequest(error), res);
    this.usuarioRepository
      .crear(createUsuarioDto!)
      .then((usuario) => res.status(201).json(usuario))
      .catch((error) => this.handleError(error, res));
  };
  public modificarUsuario = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "usuario");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    const [error, modifyUsuarioDto] = ModifyUsuarioDto.create({
      ...req.body,
      id: id || undefined,
    });
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.usuarioRepository
      .actualizar(modifyUsuarioDto!)
      .then((usuario) => res.status(200).json(usuario))
      .catch((error) => this.handleError(error, res));
  };
  public obtenerUsuarioId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "usuario");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);
    this.usuarioRepository
      .obtenerPorId(Number(id))
      .then((usuarios) => {
        if (!usuarios)
          return this.handleError(
            CustomError.notFound("Usuario no encontrado"),
            res,
          );
        res.json(usuarios);
      })
      .catch((error) => this.handleError(error, res));
  };

  public eliminarUsuario = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "usuario");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);
    this.usuarioRepository
      .deleteById(Number(id))
      .then(() =>
        res.status(200).json({ message: "Usuario eliminado con exito" }),
      )
      .catch((error) => this.handleError(error, res));
  };

  public obtenerUsuariosPorFiltro = (req: Request, res: Response) => {
    const [error, filterUsuarioDto] = FilterUsuarioDto.create(req.query);
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.usuarioRepository
      .obtenerTodos(filterUsuarioDto!)
      .then((usuarios) => {
        return res.json(usuarios);
      })
      .catch((error) => this.handleError(error, res));
  };
  public activarUsuarioId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "usuario");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);
    this.usuarioRepository
      .cambiarEstatus(Number(id), "ACTIVO")
      .then((usuarios) => {
        res.json(usuarios);
      })
      .catch((error) => this.handleError(error, res));
  };
  public desactivarUsuarioId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "usuario");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);
    this.usuarioRepository
      .cambiarEstatus(Number(id), "INACTIVO")
      .then((usuarios) => {
        res.json(usuarios);
      })
      .catch((error) => this.handleError(error, res));
  };
  public suspenderUsuarioId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "usuario");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);
    this.usuarioRepository
      .cambiarEstatus(Number(id), "SUSPENDIDO")
      .then((usuarios) => {
        res.json(usuarios);
      })
      .catch((error) => this.handleError(error, res));
  };
}
