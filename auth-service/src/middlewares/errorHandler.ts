import type { Request, Response, NextFunction } from "express";

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  const message = err.message ?? "Internal server error";

  if (message.startsWith("VALIDATION:")) {
    res.status(400).json({ error: message.replace("VALIDATION:", "") });
    return;
  }

  switch (message) {
    case "EMAIL_ALREADY_EXISTS":
      res.status(409).json({ error: "E-mail já cadastrado" });
      return;
    case "INVALID_CREDENTIALS":
      res.status(401).json({ error: "E-mail ou senha inválidos" });
      return;
    case "INVALID_REFRESH_TOKEN":
      res.status(401).json({ error: "Refresh token inválido ou expirado" });
      return;
    default:
      res.status(500).json({ error: "Erro interno do servidor" });
  }
}
