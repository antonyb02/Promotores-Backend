import { Router } from "express";
import { UsuariosController } from "./controller";
import { PrismaUsuarioRepository } from "../../infrastructure/repositories/PrismaUsuarioRepository";
import { AuthMiddleware } from "../middlewares/auth.middleware";

export class UsuariosRoutes {
  static get routes(): Router {
    const router = Router();
    const prismaUsuarioRepository = new PrismaUsuarioRepository();
    const controllerUsuarios = new UsuariosController(prismaUsuarioRepository);

    //Autenticacion
    router.use(AuthMiddleware.validarJWT);

    //GET
    router.get(
      "/",
      AuthMiddleware.verificarPermiso("usuarios:leer"),
      controllerUsuarios.obtenerUsuariosPorFiltro,
    );
    router.get(
      "/:id",
      AuthMiddleware.verificarPermiso("usuarios:leer"),
      controllerUsuarios.obtenerUsuarioId,
    );

    //POST
    router.post(
      "/",
      AuthMiddleware.verificarPermiso("usuarios:crear"),
      controllerUsuarios.crearUsuario,
    );

    //PUT
    router.put(
      "/:id",
      AuthMiddleware.verificarPermiso("usuarios:modificar"),
      controllerUsuarios.modificarUsuario,
    );

    //PATCH
    router.patch(
      "/activar/:id",
      AuthMiddleware.verificarPermiso("usuarios:modificar"),
      controllerUsuarios.activarUsuarioId,
    );
    router.patch(
      "/desactivar/:id",
      AuthMiddleware.verificarPermiso("usuarios:modificar"),
      controllerUsuarios.desactivarUsuarioId,
    );
    router.patch(
      "/suspender/:id",
      AuthMiddleware.verificarPermiso("usuarios:modificar"),
      controllerUsuarios.suspenderUsuarioId,
    );
    //DELETE
    router.delete(
      "/:id",
      AuthMiddleware.verificarPermiso("usuarios:eliminar"),
      controllerUsuarios.eliminarUsuario,
    );

    return router;
  }
}
