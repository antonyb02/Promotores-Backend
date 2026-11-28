import { Router } from "express";
import { AuthController } from "./controller";
import { PrismaUsuarioRepository } from "../../infrastructure/repositories/PrismaUsuarioRepository";
import { PrismaTaquillaRepository } from "../../infrastructure/repositories/PrismaTaquillaRepository";

export class AuthRoutes {
  static get routes(): Router {
    const router = Router();
    const prismaUsuarioRepository = new PrismaUsuarioRepository();
    const prismaTaquillaRepository = new PrismaTaquillaRepository();
    const controller = new AuthController(
      prismaUsuarioRepository,
      prismaTaquillaRepository,
    );

    router.post("/", controller.loginUsuario);
    router.post("/taquillas", controller.loginTaquilla);

    return router;
  }
}
