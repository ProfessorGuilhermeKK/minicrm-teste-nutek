import { Hono } from "hono";
import { cors } from "hono/cors";
import { jwtAuth } from "./middlewares/jwt.js";
import { authRoutes } from "./routes/auth.js";
import { contactRoutes } from "./routes/contacts.js";

export type Env = {
  AUTH_SERVICE_URL: string;
  N8N_BASE_URL: string;
  JWT_SECRET: string;
};

const app = new Hono<{ Bindings: Env }>();

const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
  "https://minicrm.pages.dev",
];

app.use(
  "*",
  cors({
    origin: (origin) => (origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]),
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  })
);

app.route("/auth", authRoutes);
app.use("/contacts/*", jwtAuth());
app.route("/contacts", contactRoutes);

app.get("/health", (c) => c.json({ status: "ok" }));

export default app;
