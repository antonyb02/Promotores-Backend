import "dotenv/config";

import * as env from "env-var";

export const envs = {
  DATABASE_URL: env.get("DATABASE_URL").required().asString(),
  JWT_SEED: env.get("JWT_SEED").required().asString(),
};
