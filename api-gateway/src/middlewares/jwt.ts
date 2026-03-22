import { createMiddleware } from "hono/factory";
import * as jose from "jose";

export function jwtAuth() {
  return createMiddleware<{ Bindings: Env; Variables: { userId: string; userEmail: string } }>(async (c, next) => {
    const auth = c.req.header("Authorization");
    if (!auth?.startsWith("Bearer ")) {
      return c.json({ error: "Token não informado" }, 401);
    }
    const token = auth.slice(7);
    const secret = c.env.JWT_SECRET;
    if (!secret) {
      return c.json({ error: "Configuração do servidor inválida" }, 500);
    }
    try {
      const key = new TextEncoder().encode(secret);
      const { payload } = await jose.jwtVerify(token, key, { algorithms: ["HS256"] });
      const sub = payload.sub;
      const email = (payload.email as string) ?? "";
      if (!sub) {
        return c.json({ error: "Token inválido" }, 401);
      }
      c.set("userId", sub);
      c.set("userEmail", email);
      await next();
    } catch {
      return c.json({ error: "Token inválido ou expirado" }, 401);
    }
  });
}

type Env = { JWT_SECRET: string };
