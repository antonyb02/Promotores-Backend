import { Request, Response } from "express";
import { CustomError } from "../../domain/errors/custom.error";
import { PrismaVendedorRepository } from "../../infrastructure/repositories/PrismaVendedorRepository";
import { BaseController } from "../shared/base.controller";
import { CreateVendedorDto } from "../../domain/dtos/vendedores/create-vendedor.dto";
import { ModifyVendedorDto } from "../../domain/dtos/vendedores/modify-vendedor.dto";
import { FilterVendedorDto } from "../../domain/dtos/vendedores/filter-vendedor.dto";
import { ObtenerVendedorCedulaDto } from "../../domain/dtos/vendedores/obtener-vendedor-cedula.dto";

export class VendedoresController extends BaseController {
  constructor(private readonly vendedorRepository: PrismaVendedorRepository) {
    super();
  }

  public crearVendedor = (req: Request, res: Response) => {
    const [error, createVendedorDto] = CreateVendedorDto.create({
      ...(req.body || {}),
      ...(req.usuarioAuth && { creadoPorUsuarioId: req.usuarioAuth.id }),
      ...(req.taquillaAuth && { creadoPorTaquillaId: req.taquillaAuth.id }),
    });
    if (error) return this.handleError(CustomError.badRequest(error), res);
    this.vendedorRepository
      .crear(createVendedorDto!)
      .then((vendedor) => res.status(201).json(vendedor))
      .catch((error) => this.handleError(error, res));
  };
  public modificarVendedor = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "Vendedor");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    const [error, modifyVendedorDto] = ModifyVendedorDto.create({
      ...req.body,
      id: id || undefined,
    });
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.vendedorRepository
      .actualizar(modifyVendedorDto!)
      .then((vendedor) => res.status(200).json(vendedor))
      .catch((error) => this.handleError(error, res));
  };
  public obtenerVendedorId = (req: Request, res: Response) => {
    const [error, id] = this.validateId(req.params.id, "Vendedor");
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.vendedorRepository
      .obtenerPorId(Number(id))
      .then((vendedor) => {
        if (!vendedor)
          return this.handleError(
            CustomError.notFound("Vendedor no encontrado"),
            res,
          );
        res.json(vendedor);
      })
      .catch((error) => this.handleError(error, res));
  };

  public eliminarVendedor = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "Vendedor");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);
    this.vendedorRepository
      .deleteById(Number(id))
      .then(() =>
        res.status(200).json({ message: "Vendedor eliminado con exito" }),
      )
      .catch((error) => this.handleError(error, res));
  };

  public obtenerVendedorPorFiltro = (req: Request, res: Response) => {
    const [error, filterVendedorDto] = FilterVendedorDto.create(req.query);
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.vendedorRepository
      .obtenerTodos(filterVendedorDto!)
      .then((vendedores) => {
        return res.json(vendedores);
      })
      .catch((error) => this.handleError(error, res));
  };
  public activarVendedorId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "Vendedor");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    this.vendedorRepository
      .cambiarEstatus(Number(id), "ACTIVO")
      .then((vendedor) => {
        res.json(vendedor);
      })
      .catch((error) => this.handleError(error, res));
  };
  public desactivarVendedorId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "Vendedor");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    this.vendedorRepository
      .cambiarEstatus(Number(id), "INACTIVO")
      .then((vendedor) => {
        res.json(vendedor);
      })
      .catch((error) => this.handleError(error, res));
  };
  public suspenderVendedorId = (req: Request, res: Response) => {
    const [errorValidate, id] = this.validateId(req.params.id, "Vendedor");
    if (errorValidate)
      return this.handleError(CustomError.badRequest(errorValidate), res);

    this.vendedorRepository
      .cambiarEstatus(Number(id), "SUSPENDIDO")
      .then((vendedor) => {
        res.json(vendedor);
      })
      .catch((error) => this.handleError(error, res));
  };
  public obtenerVendedorPorCedula = (req: Request, res: Response) => {
    const [error, buscarCedulaDto] = ObtenerVendedorCedulaDto.create(
      req.params,
    );
    if (error) return this.handleError(CustomError.badRequest(error), res);

    this.vendedorRepository
      .obtenerPorCedula(buscarCedulaDto!.cedula, buscarCedulaDto!.tipoCedula)
      .then((vendedor) => {
        if (!vendedor) {
          return this.handleError(
            CustomError.notFound(
              `Vendedor con cédula ${buscarCedulaDto!.tipoCedula}-${buscarCedulaDto!.cedula} no encontrado`,
            ),
            res,
          );
        }
        res.json(vendedor);
      })
      .catch((error) => this.handleError(error, res));
  };
}
