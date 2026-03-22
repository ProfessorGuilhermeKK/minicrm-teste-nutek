import { Hono } from "hono";
import type { Env } from "../index.js";

type Variables = { userId: string; userEmail: string };

const app = new Hono<{ Bindings: Env; Variables: Variables }>();

async function proxyToN8n(c: any, path: string, method: string, body?: string) {
  const base = c.env.N8N_BASE_URL;
  if (!base) {
    return c.json({ error: "N8N_BASE_URL não configurada" }, 500);
  }
  const url = `${base.replace(/\/$/, "")}/webhook${path}`;
  const userId = c.get("userId");
  const userEmail = c.get("userEmail");
  const headers = new Headers(c.req.raw.headers);
  headers.delete("Host");
  headers.set("x-user-id", userId);
  headers.set("x-user-email", userEmail);
  const res = await fetch(url, {
    method,
    headers,
    body: body ?? (method !== "GET" && method !== "HEAD" ? await c.req.raw.clone().text() : undefined),
  });
  const text = await res.text();
  if (res.status === 204) {
    return new Response(null, { status: 204 });
  }
  return new Response(text, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers,
  });
}

app.get("/", (c) => proxyToN8n(c, "/contacts", "GET"));
app.post("/", (c) => proxyToN8n(c, "/contacts", "POST"));
app.delete("/:id", (c) => proxyToN8n(c, `/contacts/${c.req.param("id")}`, "DELETE"));

export const contactRoutes = app;
