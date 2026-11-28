import { Request, Response } from "express";
import { CustomError } from "../../domain/errors/custom.error";
import { PrismaTaquillaRepository } from "../../infrastructure/repositories/PrismaTaquillaRepository";
import { CreateTaquillaDto } from "../../domain/dtos/taquillas/create-taquilla.dto";
import { ModifyTaquillaDto } from "../../domain/dtos/taquillas/modify-taquilla.dto";
import { FilterTaquillaDto } from "../../domain/dtos/taquillas/filter-taquilla.dto";
import { BaseController } from "../shared/base.controller";

export class TaquillasController extends BaseController {
  constructor(private readonly taquillaRepository: PrismaTaquillaRepository) {
    super();
  }

  public crearTaquilla = (req: Request, res: Response) => {
    const [error, createTaquillaDto] = CreateTaquillaDto.create({
      ...(req.body || {}),
      creadoPorId: req.usuarioAuth?.id,
    });
    if (error) return this.handleError(CustomError.badRequest(error), res);
    this.taquillaRepository
      .crear(createTaquillaDto!)
      .then((taquilla) => res.status(201).json(taquilla))
      .catch((error) => this.handleError(error, res));
  };
  public modificarTaquilla = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "taquilla");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    const [error, modifyTaquillaDto] = ModifyTaquillaDto.create({
      ...req.body,
      id: id || undefined,
    });
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.taquillaRepository
      .actualizar(modifyTaquillaDto!)
      .then((taquilla) => res.status(200).json(taquilla))
      .catch((error) => this.handleError(error, res));
  };
  public obtenerTaquillaId = (req: Request, res: Response) => {
    const [error, id] = this.validateId(req.params.id, "taquilla");
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.taquillaRepository
      .obtenerPorId(Number(id))
      .then((taquilla) => {
        if (!taquilla)
          return this.handleError(
            CustomError.notFound("Taquilla no encontrada"),
            res,
          );
        res.json(taquilla);
      })
      .catch((error) => this.handleError(error, res));
  };

  public eliminarTaquilla = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "taquilla");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);
    this.taquillaRepository
      .deleteById(Number(id))
      .then(() =>
        res.status(200).json({ message: "Taquilla eliminada con exito" }),
      )
      .catch((error) => this.handleError(error, res));
  };

  public obtenerTaquillaPorFiltro = (req: Request, res: Response) => {
    const [error, filterTaquillaDto] = FilterTaquillaDto.create(req.query);
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.taquillaRepository
      .obtenerTodos(filterTaquillaDto!)
      .then((taquillas) => {
        return res.json(taquillas);
      })
      .catch((error) => this.handleError(error, res));
  };
  public activarTaquillaId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "taquilla");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    this.taquillaRepository
      .cambiarEstatus(Number(id), "ACTIVO")
      .then((taquilla) => {
        res.json(taquilla);
      })
      .catch((error) => this.handleError(error, res));
  };
  public desactivarTaquillaId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "taquilla");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    this.taquillaRepository
      .cambiarEstatus(Number(id), "INACTIVO")
      .then((taquilla) => {
        res.json(taquilla);
      })
      .catch((error) => this.handleError(error, res));
  };
  public suspenderTaquillaId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "taquilla");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    this.taquillaRepository
      .cambiarEstatus(Number(id), "SUSPENDIDO")
      .then((taquilla) => {
        res.json(taquilla);
      })
      .catch((error) => this.handleError(error, res));
  };
}
