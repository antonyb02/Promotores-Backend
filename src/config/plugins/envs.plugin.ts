import "dotenv/config";

import * as env from "env-var";

export const envs = {
  DATABASE_URL: env.get("DATABASE_URL").required().asString(),
  JWT_SEED: env.get("JWT_SEED").required().asString(),
  // Dentro de tu objeto envs en src/config/envs.ts
  FRONTEND_URL: env
    .get("FRONTEND_URL")
    .default("http://localhost:5173")
    .asString(),
};
