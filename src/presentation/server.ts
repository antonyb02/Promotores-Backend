import express, { NextFunction, Request, Response, Router } from "express";
import cors from "cors";
import { envs } from "../config/plugins/envs.plugin";

interface Options {
  port: number;
  router: Router;
}

export class Server {
  private app = express();
  private readonly port: number;
  private readonly routes: Router;

  constructor(options: Options) {
    const { port, router } = options;
    this.port = port;
    this.routes = router;
  }

  async start() {
    // 1. Orígenes permitidos desde variable de entorno (separados por coma)
    const allowedOrigins = envs.FRONTEND_URL.split(",").map((url) =>
      url.trim().replace(/\/$/, ""),
    );

    // 2. Middlewares
    this.app.use(
      cors({
        origin: (origin, callback) => {
          // Permitir peticiones sin origin (Postman, Thunder Client, curl, apps móviles)
          if (!origin) return callback(null, true);

          if (allowedOrigins.includes(origin)) {
            return callback(null, true);
          }

          return callback(new Error("Origen no permitido por política CORS"));
        },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true,
      }),
    );

    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // 3. Routes
    this.app.use(this.routes);

    // 4. Manejador global para errores de CORS o JSON malformado en el body
    this.app.use(
      (err: Error, _req: Request, res: Response, _next: NextFunction) => {
        if (err.message.includes("CORS")) {
          return res.status(403).json({ error: err.message });
        }
        return res.status(400).json({ error: "Petición inválida" });
      },
    );

    this.app.listen(this.port, () =>
      console.log(`[Express] Server Running on port ${this.port}`),
    );
  }
}
