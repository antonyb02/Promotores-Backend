import { Request, Response } from "express";
import { CustomError } from "../../domain/errors/custom.error";
import { BaseController } from "../shared/base.controller";
import { PrismaListaRepository } from "../../infrastructure/repositories/PrismaListasRepository";
import { CreateListaDto } from "../../domain/dtos/listas/create-lista.dto";
import { FilterListaDto } from "../../domain/dtos/listas/filter-lista.dto";

export class ListasController extends BaseController {
  constructor(private readonly listaRepository: PrismaListaRepository) {
    super();
  }

  public crearLista = (req: Request, res: Response) => {
    const [error, createListaDto] = CreateListaDto.create({
      ...(req.body || {}),
      ...(req.taquillaAuth && { taquillaId: req.taquillaAuth.id }),
    });
    if (error) return this.handleError(CustomError.badRequest(error), res);
    this.listaRepository
      .crear(createListaDto!)
      .then((lista) => res.status(201).json(lista))
      .catch((error) => this.handleError(error, res));
  };

  public obtenerListaId = (req: Request, res: Response) => {
    const [error, id] = this.validateId(req.params.id, "Lista");
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.listaRepository
      .obtenerPorId(Number(id))
      .then((lista) => {
        if (
          !lista ||
          (req.taquillaAuth &&
            lista.creadoPorTaquilla.id !== req.taquillaAuth.id)
        ) {
          return this.handleError(
            CustomError.notFound(
              "Lista no encontrada o no pertenece a este usuario",
            ),
            res,
          );
        }
        res.json(lista);
      })
      .catch((error) => this.handleError(error, res));
  };

  public eliminarLista = (req: Request, res: Response) => {
    if (!req.taquillaAuth) {
      return this.handleError(
        CustomError.unauthorized(
          "Solo una taquilla autenticada puede anular listas",
        ),
        res,
      );
    }
    const [errorValidate, id] = this.validateId(req.params.id, "Lista");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);
    const [errorValidateTaq, idTaquilla] = this.validateId(
      req.taquillaAuth?.id,
      "Lista",
    );
    if (errorValidateTaq)
      return this.handleError(CustomError.badRequest(errorValidateTaq), res);
    this.listaRepository
      .deleteById(Number(id), Number(idTaquilla))
      .then(() => res.status(200).json({ message: "Lista anulada con exito" }))
      .catch((error) => this.handleError(error, res));
  };

  public obtenerListaPorFiltro = (req: Request, res: Response) => {
    const [error, filterListaDto] = FilterListaDto.create({
      ...req.query,
      ...(req.taquillaAuth && { taquillaId: req.taquillaAuth.id }),
    });
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.listaRepository
      .obtenerPorFiltro(filterListaDto!)
      .then((listas) => res.json(listas))
      .catch((error) => this.handleError(error, res));
  };
  public obtenerResumenTaquillas = (req: Request, res: Response) => {
    const [error, filterListaDto] = FilterListaDto.create(req.query);
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.listaRepository
      .obtenerResumenPorTaquilla(filterListaDto!)
      .then((resumen) => res.json(resumen))
      .catch((error) => this.handleError(error, res));
  };
}
