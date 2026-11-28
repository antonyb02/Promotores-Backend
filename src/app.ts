import { AppRoutes } from "./presentation/routes";
import { Server } from "./presentation/server";

async function main() {
  const server = new Server({
    port: 3001,
    router: AppRoutes.routes,
  });

  server.start();
}

main();
