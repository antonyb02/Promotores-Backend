import { Router } from "express";
import { AuthMiddleware } from "../middlewares/auth.middleware";
import { ListasController } from "./controller";
import { PrismaListaRepository } from "../../infrastructure/repositories/PrismaListasRepository";

export class ListasRoutes {
  static get routes(): Router {
    const router = Router();
    const prismaListasRepository = new PrismaListaRepository();
    const controllerLista = new ListasController(prismaListasRepository);

    //Autenticacion

    router.get(
      "/",
      [
        AuthMiddleware.validarJWTUsuarioOTaquilla,
        AuthMiddleware.verificarPermiso("listas:leer", true),
      ],
      controllerLista.obtenerListaPorFiltro,
    );

    router.get(
      "/resumen-taquillas",
      [
        AuthMiddleware.validarJWT,
        AuthMiddleware.verificarPermiso("listas:leer"),
      ],
      controllerLista.obtenerResumenTaquillas,
    );
    router.get(
      "/:id",
      [
        AuthMiddleware.validarJWTUsuarioOTaquilla,
        AuthMiddleware.verificarPermiso("listas:leer", true),
      ],
      controllerLista.obtenerListaId,
    );

    // POST: EXCLUSIVO para Taquillas (una sola consulta de validación JWT)
    router.post(
      "/",
      AuthMiddleware.validarJWTTaquilla,
      controllerLista.crearLista,
    );

    // DELETE: EXCLUSIVO para Taquillas (anulación de sus propias listas antes del cierre)
    router.delete(
      "/:id",
      AuthMiddleware.validarJWTTaquilla,
      controllerLista.eliminarLista,
    );

    return router;
  }
}
