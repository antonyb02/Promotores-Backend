import { Router } from "express";
import { AuthMiddleware } from "../middlewares/auth.middleware";
import { VendedoresController } from "./controller";
import { PrismaVendedorRepository } from "../../infrastructure/repositories/PrismaVendedorRepository";

export class VendedoresRoutes {
  static get routes(): Router {
    const router = Router();
    const prismaVendedoresRepository = new PrismaVendedorRepository();
    const controllerVendedor = new VendedoresController(
      prismaVendedoresRepository,
    );

    //Autenticacion
    router.use(AuthMiddleware.validarJWTUsuarioOTaquilla);

    //GET
    router.get(
      "/",
      AuthMiddleware.verificarPermiso("vendedores:leer", true),
      controllerVendedor.obtenerVendedorPorFiltro,
    );
    router.get(
      "/:id",
      AuthMiddleware.verificarPermiso("vendedores:leer", true),
      controllerVendedor.obtenerVendedorId,
    );
    router.get(
      "/:tipoCedula/:cedula",
      AuthMiddleware.verificarPermiso("vendedores:leer", true),
      controllerVendedor.obtenerVendedorPorCedula,
    );

    //POST
    router.post(
      "/",
      AuthMiddleware.verificarPermiso("vendedores:crear", true),
      controllerVendedor.crearVendedor,
    );

    //PUT
    router.put(
      "/:id",
      AuthMiddleware.verificarPermiso("vendedores:modificar", true),
      controllerVendedor.modificarVendedor,
    );

    //PATCH
    router.patch(
      "/activar/:id",
      AuthMiddleware.verificarPermiso("vendedores:modificar", true),
      controllerVendedor.activarVendedorId,
    );
    router.patch(
      "/desactivar/:id",
      AuthMiddleware.verificarPermiso("vendedores:modificar", true),
      controllerVendedor.desactivarVendedorId,
    );
    router.patch(
      "/suspender/:id",
      AuthMiddleware.verificarPermiso("vendedores:modificar", true),
      controllerVendedor.suspenderVendedorId,
    );
    //DELETE
    router.delete(
      "/:id",
      AuthMiddleware.verificarPermiso("vendedores:eliminar"),
      controllerVendedor.eliminarVendedor,
    );

    return router;
  }
}
