import { Hono } from "hono";
import type { Env } from "../index.js";

const app = new Hono<{ Bindings: Env }>();

async function proxyToAuth(c: any, path: string, method: string) {
  const base = c.env.AUTH_SERVICE_URL;
  if (!base) {
    return c.json({ error: "AUTH_SERVICE_URL não configurada" }, 500);
  }
  const url = `${base.replace(/\/$/, "")}/auth${path}`;
  const headers = new Headers(c.req.raw.headers);
  headers.delete("Host");
  const body = method !== "GET" && method !== "HEAD" ? await c.req.raw.clone().arrayBuffer() : undefined;
  const res = await fetch(url, { method, headers, body });
  const text = await res.text();
  return new Response(text, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers,
  });
}

app.all("/*", async (c) => {
  const path = c.req.path === "/auth" ? "" : c.req.path.replace(/^\/auth/, "");
  return proxyToAuth(c, path, c.req.method);
});

export const authRoutes = app;
