import express from "express";
import { loadEnv } from "./config/env.js";
import { closeRedis } from "./config/redis.js";
import { createAuthRouter } from "./routes/auth.routes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const env = loadEnv();
const app = express();

app.use(express.json());

app.use("/auth", createAuthRouter(env));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(errorHandler);

const server = app.listen(env.PORT, () => {
  console.log(`Auth service listening on port ${env.PORT}`);
});

async function shutdown(): Promise<void> {
  server.close();
  await closeRedis();
  process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
