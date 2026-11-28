import { Request, Response, Router } from "express";
import { PrismaUsuarioRepository } from "../../infrastructure/repositories/PrismaUsuarioRepository";
import { AuthMiddleware } from "../middlewares/auth.middleware";
import { TaquillasController } from "./controller";
import { PrismaTaquillaRepository } from "../../infrastructure/repositories/PrismaTaquillaRepository";

export class TaquillasRoutes {
  static get routes(): Router {
    const router = Router();
    const prismaTaquillasRepository = new PrismaTaquillaRepository();
    const controllerTaquilla = new TaquillasController(
      prismaTaquillasRepository,
    );

    //Autenticacion
    router.use(AuthMiddleware.validarJWT);

    //GET
    router.get(
      "/",
      AuthMiddleware.verificarPermiso("taquillas:leer"),
      controllerTaquilla.obtenerTaquillaPorFiltro,
    );
    router.get(
      "/:id",
      AuthMiddleware.verificarPermiso("taquillas:leer"),
      controllerTaquilla.obtenerTaquillaId,
    );

    //POST
    router.post(
      "/",
      AuthMiddleware.verificarPermiso("taquillas:crear"),
      controllerTaquilla.crearTaquilla,
    );

    //PUT
    router.put(
      "/:id",
      AuthMiddleware.verificarPermiso("taquillas:modificar"),
      controllerTaquilla.modificarTaquilla,
    );

    //PATCH
    router.patch(
      "/activar/:id",
      AuthMiddleware.verificarPermiso("taquillas:modificar"),
      controllerTaquilla.activarTaquillaId,
    );
    router.patch(
      "/desactivar/:id",
      AuthMiddleware.verificarPermiso("taquillas:modificar"),
      controllerTaquilla.desactivarTaquillaId,
    );
    router.patch(
      "/suspender/:id",
      AuthMiddleware.verificarPermiso("taquillas:modificar"),
      controllerTaquilla.suspenderTaquillaId,
    );
    //DELETE
    router.delete(
      "/:id",
      AuthMiddleware.verificarPermiso("taquillas:eliminar"),
      controllerTaquilla.eliminarTaquilla,
    );

    return router;
  }
}
