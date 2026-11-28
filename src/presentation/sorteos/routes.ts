import { Router } from "express";
import { AuthMiddleware } from "../middlewares/auth.middleware";
import { SorteosController } from "./controller";
import { PrismaSorteoRepository } from "../../infrastructure/repositories/PrismaSorteoRepository";

export class SorteosRoutes {
  static get routes(): Router {
    const router = Router();
    const prismaSorteosRepository = new PrismaSorteoRepository();
    const controllerSorteo = new SorteosController(prismaSorteosRepository);

    //Autenticacion
    router.use(AuthMiddleware.validarJWTUsuarioOTaquilla);

    //GET
    router.get(
      "/",
      AuthMiddleware.verificarPermiso("sorteos:leer", true),
      controllerSorteo.obtenerSorteoPorFiltro,
    );
    router.get(
      "/:id",
      AuthMiddleware.verificarPermiso("sorteos:leer", true),
      controllerSorteo.obtenerSorteoId,
    );

    //POST
    router.post(
      "/",
      AuthMiddleware.verificarPermiso("sorteos:crear"),
      controllerSorteo.crearSorteo,
    );

    //PUT
    router.put(
      "/:id",
      AuthMiddleware.verificarPermiso("sorteos:modificar"),
      controllerSorteo.modificarSorteo,
    );

    //PATCH
    router.patch(
      "/activar/:id",
      AuthMiddleware.verificarPermiso("sorteos:modificar"),
      controllerSorteo.activarSorteoId,
    );
    router.patch(
      "/desactivar/:id",
      AuthMiddleware.verificarPermiso("sorteos:modificar"),
      controllerSorteo.desactivarSorteoId,
    );
    router.patch(
      "/suspender/:id",
      AuthMiddleware.verificarPermiso("sorteos:modificar"),
      controllerSorteo.suspenderSorteoId,
    );
    //DELETE
    router.delete(
      "/:id",
      AuthMiddleware.verificarPermiso("sorteos:eliminar"),
      controllerSorteo.eliminarSorteo,
    );

    return router;
  }
}
