import express, { Router } from "express";
import cors from "cors";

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
    //Middlewares

    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    //Routes

    this.app.use(this.routes);

    this.app.listen(this.port, () =>
      console.log(`[Express] Server Running on port ${this.port}`),
    );
  }
}
