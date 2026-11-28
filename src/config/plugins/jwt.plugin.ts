import jwt, { SignOptions } from "jsonwebtoken";
import { envs } from "./envs.plugin";

const JWT_SEED = envs.JWT_SEED;

export class JwtAdapter {
  static generarToken(payload: any, duration: SignOptions["expiresIn"] = "2h") {
    return new Promise((resolve) => {
      jwt.sign(payload, JWT_SEED, { expiresIn: duration }, (err, token) => {
        if (err) return resolve(null);
        resolve(token);
      });
    });
  }

  static validarToken<T>(token: string): Promise<T | null> {
    return new Promise((resolve) => {
      jwt.verify(token, JWT_SEED, (err, decoded) => {
        if (err) return resolve(null);
        resolve(decoded as T);
      });
    });
  }
}
