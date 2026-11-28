import { Request, Response } from "express";
import { CustomError } from "../../domain/errors/custom.error";
import { PrismaUsuarioRepository } from "../../infrastructure/repositories/PrismaUsuarioRepository";
import { BcryptAdapter } from "../../config/plugins/bcrypt.plugin";
import { JwtAdapter } from "../../config/plugins/jwt.plugin";
import { LoginUsuarioDto } from "../../domain/dtos/auth/login-usuario.dto";
import { PrismaTaquillaRepository } from "../../infrastructure/repositories/PrismaTaquillaRepository";
import { BaseController } from "../shared/base.controller";

export class AuthController extends BaseController {
  constructor(
    private readonly usuarioRepository: PrismaUsuarioRepository,
    private readonly taquillaRepository: PrismaTaquillaRepository,
  ) {
    super();
  }
  public loginUsuario = async (req: Request, res: Response) => {
    const [error, loginDto] = LoginUsuarioDto.create(req.body);
    if (error) return this.handleError(CustomError.badRequest(error), res);

    try {
      // 1. Consultamos a través del repositorio
      const usuarioDb = await this.usuarioRepository.obtenerParaLogin(
        loginDto!.usuario,
      );
      if (!usuarioDb) {
        return this.handleError(
          CustomError.unauthorized("Credenciales no válidas"),
          res,
        );
      }

      // 2. Verificamos estatus activo
      if (usuarioDb.estatus !== "ACTIVO") {
        return this.handleError(
          CustomError.forbidden(
            "El usuario se encuentra inactivo o suspendido",
          ),
          res,
        );
      }

      // 3. Comparamos la contraseña
      const esPasswordValida = BcryptAdapter.compare(
        loginDto!.password,
        usuarioDb.password,
      );
      if (!esPasswordValida) {
        return this.handleError(
          CustomError.unauthorized("Credenciales no válidas"),
          res,
        );
      }

      // 4. Generamos el token JWT
      const token = await JwtAdapter.generarToken({
        id: usuarioDb.id,
        usuario: usuarioDb.usuario,
        rol: usuarioDb.rol,
        permisos: usuarioDb.permisos,
        tipo: "USUARIO",
      });

      if (!token) {
        return this.handleError(
          CustomError.internalServer("Error al generar el token de sesión"),
          res,
        );
      }

      // 5. Quitamos el hash antes de responder
      const { password, ...usuarioSinPassword } = usuarioDb;

      return res.json({
        usuario: usuarioSinPassword,
        token,
      });
    } catch (err) {
      return this.handleError(err, res);
    }
  };
  public loginTaquilla = async (req: Request, res: Response) => {
    const [error, loginDto] = LoginUsuarioDto.create(req.body);
    if (error) return this.handleError(CustomError.badRequest(error), res);

    try {
      // 1. Consultamos a través del repositorio
      const usuarioDb = await this.taquillaRepository.obtenerParaLogin(
        loginDto!.usuario,
      );
      if (!usuarioDb) {
        return this.handleError(
          CustomError.unauthorized("Credenciales no válidas"),
          res,
        );
      }

      // 2. Verificamos estatus activo
      if (usuarioDb.estatus !== "ACTIVO") {
        return this.handleError(
          CustomError.forbidden(
            "El usuario se encuentra inactivo o suspendido",
          ),
          res,
        );
      }

      // 3. Comparamos la contraseña
      const esPasswordValida = BcryptAdapter.compare(
        loginDto!.password,
        usuarioDb.password,
      );
      if (!esPasswordValida) {
        return this.handleError(
          CustomError.unauthorized("Credenciales no válidas"),
          res,
        );
      }

      // 4. Generamos el token JWT
      const tokenTaquilla = await JwtAdapter.generarToken({
        id: usuarioDb.id,
        taquilla: usuarioDb.usuario,
        tipo: "TAQUILLA",
      });

      if (!tokenTaquilla) {
        return this.handleError(
          CustomError.internalServer("Error al generar el token de sesión"),
          res,
        );
      }

      // 5. Quitamos el hash antes de responder
      const { password, ...usuarioSinPassword } = usuarioDb;

      return res.json({
        usuario: usuarioSinPassword,
        tokenTaquilla,
      });
    } catch (err) {
      return this.handleError(err, res);
    }
  };
}
