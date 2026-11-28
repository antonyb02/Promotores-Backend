import { Request, Response } from "express";
import { CustomError } from "../../domain/errors/custom.error";
import { PrismaSorteoRepository } from "../../infrastructure/repositories/PrismaSorteoRepository";
import { BaseController } from "../shared/base.controller";
import { CreateSorteoDto } from "../../domain/dtos/sorteos/create-sorteo.dto";
import { ModifySorteoDto } from "../../domain/dtos/sorteos/modify-sorteo.dto";
import { FilterSorteoDto } from "../../domain/dtos/sorteos/filter-sorteo.dto";

export class SorteosController extends BaseController {
  constructor(private readonly sorteoRepository: PrismaSorteoRepository) {
    super();
  }

  public crearSorteo = (req: Request, res: Response) => {
    const [error, createSorteoDto] = CreateSorteoDto.create({
      ...(req.body || {}),
      ...(req.usuarioAuth && { creadoPorId: req.usuarioAuth.id }),
    });
    if (error) return this.handleError(CustomError.badRequest(error), res);
    this.sorteoRepository
      .crear(createSorteoDto!)
      .then((sorteo) => res.status(201).json(sorteo))
      .catch((error) => this.handleError(error, res));
  };
  public modificarSorteo = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "Sorteo");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    const [error, modifySorteoDto] = ModifySorteoDto.create({
      ...req.body,
      id: id || undefined,
    });
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.sorteoRepository
      .actualizar(modifySorteoDto!)
      .then((sorteo) => res.status(200).json(sorteo))
      .catch((error) => this.handleError(error, res));
  };
  public obtenerSorteoId = (req: Request, res: Response) => {
    const [error, id] = this.validateId(req.params.id, "Sorteo");
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.sorteoRepository
      .obtenerPorId(Number(id))
      .then((sorteo) => {
        if (!sorteo)
          return this.handleError(
            CustomError.notFound("Sorteo no encontrado"),
            res,
          );
        res.json(sorteo);
      })
      .catch((error) => this.handleError(error, res));
  };

  public eliminarSorteo = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "Sorteo");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);
    this.sorteoRepository
      .deleteById(Number(id))
      .then(() =>
        res.status(200).json({ message: "Sorteo eliminado con exito" }),
      )
      .catch((error) => this.handleError(error, res));
  };

  public obtenerSorteoPorFiltro = (req: Request, res: Response) => {
    const [error, filterSorteoDto] = FilterSorteoDto.create(req.query);
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.sorteoRepository
      .obtenerTodos(filterSorteoDto!)
      .then((sorteos) => {
        return res.json(sorteos);
      })
      .catch((error) => this.handleError(error, res));
  };
  public activarSorteoId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "Sorteo");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    this.sorteoRepository
      .cambiarEstatus(Number(id), "ACTIVO")
      .then((sorteo) => {
        res.json(sorteo);
      })
      .catch((error) => this.handleError(error, res));
  };
  public desactivarSorteoId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "Sorteo");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    this.sorteoRepository
      .cambiarEstatus(Number(id), "INACTIVO")
      .then((sorteo) => {
        res.json(sorteo);
      })
      .catch((error) => this.handleError(error, res));
  };
  public suspenderSorteoId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "Sorteo");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    this.sorteoRepository
      .cambiarEstatus(Number(id), "SUSPENDIDO")
      .then((sorteo) => {
        res.json(sorteo);
      })
      .catch((error) => this.handleError(error, res));
  };
}
