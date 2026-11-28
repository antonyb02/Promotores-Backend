import { Router } from "express";
import { UsuariosRoutes } from "./usuarios/routes";
import { AuthRoutes } from "./auth/routes";
import { TaquillasRoutes } from "./taquillas/routes";
import { SorteosRoutes } from "./sorteos/routes";
import { ListasRoutes } from "./listas/routes";
import { VendedoresRoutes } from "./vendedores/routes";

export class AppRoutes {
  static get routes(): Router {
    const router = Router();
    router.use("/api/usuarios", UsuariosRoutes.routes);
    router.use("/api/taquillas", TaquillasRoutes.routes);
    router.use("/api/sorteos", SorteosRoutes.routes);
    router.use("/api/listas", ListasRoutes.routes);
    router.use("/api/vendedores", VendedoresRoutes.routes);
    router.use("/api/login", AuthRoutes.routes);

    return router;
  }
}
