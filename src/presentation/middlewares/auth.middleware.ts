import { NextFunction, Request, Response } from "express";
import { PrismaUsuarioRepository } from "../../infrastructure/repositories/PrismaUsuarioRepository";
import { CustomError } from "../../domain/errors/custom.error";
import { JwtAdapter } from "../../config/plugins/jwt.plugin";
import { JwtPayload } from "jsonwebtoken";
import { PrismaTaquillaRepository } from "../../infrastructure/repositories/PrismaTaquillaRepository";
interface UsuarioAuthInterface {
  id: number;
  usuario: string;
  rol: string;
  permisos: string[];
}

interface CustomJwtPayload {
  id: number;
  tipo: "USUARIO" | "TAQUILLA";
}

declare global {
  namespace Express {
    interface Request {
      usuarioAuth?: {
        id: number;
        usuario: string;
        rol: string;
        permisos: string[];
      };
      taquillaAuth?: {
        id: number;
        usuario: string;
      };
    }
  }
}

export class AuthMiddleware {
  private static readonly usuarioRepository = new PrismaUsuarioRepository();
  private static readonly taquillaRepository = new PrismaTaquillaRepository();

  private static extractToken(req: Request): string | null {
    const authorization = req.header("Authorization");
    if (!authorization || !authorization.startsWith("Bearer ")) return null;
    return authorization.split(" ").at(1) || null;
  }

  static async validarJWT(req: Request, res: Response, next: NextFunction) {
    const authorization = req.header("Authorization");

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ error: "No token provided OR token invalid" });
    }
    const token = authorization.split(" ").at(1) || "";
    try {
      const payload = await JwtAdapter.validarToken<CustomJwtPayload>(token);
      if (!payload || payload.tipo !== "USUARIO") {
        return res
          .status(401)
          .json({ error: "Token invalido o expirado para usuarios" });
      }

      const usuario = await AuthMiddleware.usuarioRepository.obtenerPorId(
        payload.id,
      );

      if (!usuario || usuario.estatus !== "ACTIVO") {
        return res
          .status(401)
          .json({ error: "Usuario no autorizado o inactivo" });
      }

      req.usuarioAuth = {
        id: usuario.id,
        permisos: usuario.permisos,
        rol: usuario.rol,
        usuario: usuario.usuario,
      };
      next();
    } catch (error) {
      console.error("[AuthMiddleware Error]:", error);
      return res
        .status(500)
        .json({ error: "Error interno validando la sesión" });
    }
  }
  static async validarJWTTaquilla(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    const authorization = req.header("Authorization");

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ error: "No token provided OR token invalid" });
    }
    const token = authorization.split(" ").at(1) || "";
    try {
      const payload = await JwtAdapter.validarToken<CustomJwtPayload>(token);
      if (!payload || payload.tipo !== "TAQUILLA") {
        return res
          .status(401)
          .json({ error: "Token invalido o expirado para taquilla" });
      }

      const taquilla = await AuthMiddleware.taquillaRepository.obtenerPorId(
        payload.id,
      );

      if (!taquilla || taquilla.estatus !== "ACTIVO") {
        return res
          .status(401)
          .json({ error: "Taquilla no autorizada o inactiva" });
      }

      req.taquillaAuth = {
        id: taquilla.id,
        usuario: taquilla.usuario,
      };
      next();
    } catch (error) {
      console.error("[AuthMiddleware Error]:", error);
      return res
        .status(500)
        .json({ error: "Error interno validando la sesión" });
    }
  }

  static async validarJWTUsuarioOTaquilla(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    const token = AuthMiddleware.extractToken(req);
    if (!token) {
      return res
        .status(401)
        .json({ error: "No token provided OR token invalid" });
    }

    try {
      const payload = await JwtAdapter.validarToken<CustomJwtPayload>(token);
      if (!payload || !payload.tipo) {
        return res.status(401).json({ error: "Token inválido o expirado" });
      }

      if (payload.tipo === "USUARIO") {
        const usuario = await AuthMiddleware.usuarioRepository.obtenerPorId(
          payload.id,
        );
        if (!usuario || usuario.estatus !== "ACTIVO") {
          return res
            .status(401)
            .json({ error: "Usuario no autorizado o inactivo" });
        }
        req.usuarioAuth = {
          id: usuario.id,
          permisos: usuario.permisos,
          rol: usuario.rol,
          usuario: usuario.usuario,
        };
        return next();
      }

      if (payload.tipo === "TAQUILLA") {
        const taquilla = await AuthMiddleware.taquillaRepository.obtenerPorId(
          payload.id,
        );
        if (!taquilla || taquilla.estatus !== "ACTIVO") {
          return res
            .status(401)
            .json({ error: "Taquilla no autorizada o inactiva" });
        }
        req.taquillaAuth = {
          id: taquilla.id,
          usuario: taquilla.usuario,
        };
        return next();
      }

      return res.status(401).json({ error: "Tipo de sesión no reconocido" });
    } catch (error) {
      console.error("[AuthMiddleware Error]:", error);
      return res
        .status(500)
        .json({ error: "Error interno validando la sesión" });
    }
  }
  static verificarPermiso(permisoRequerido: string, permitirTaquilla = false) {
    return (req: Request, res: Response, next: NextFunction) => {
      // Si la ruta permite taquillas y quien viene autenticado es una taquilla válida, pasa directo
      if (permitirTaquilla && req.taquillaAuth) {
        return next();
      }

      const usuario = req.usuarioAuth;
      if (!usuario) {
        return res
          .status(401)
          .json({ error: "Se requiere autenticación previa" });
      }

      if (usuario.rol === "SUPERADMIN" || usuario.permisos.includes("*")) {
        return next();
      }

      if (!usuario.permisos.includes(permisoRequerido)) {
        return res.status(403).json({
          error: `Acceso denegado: se requiere el permiso '${permisoRequerido}'`,
        });
      }

      next();
    };
  }
}
