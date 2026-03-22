import { Router } from "express";
import { registerSchema, loginSchema, refreshSchema, logoutSchema } from "../validators/auth.js";
import { validate } from "../middlewares/validate.js";
import * as authService from "../services/auth.service.js";
import type { Env } from "../config/env.js";
import type { RegisterInput, LoginInput } from "../validators/auth.js";

export function createAuthRouter(env: Env): Router {
  const router = Router();

  router.post("/register", validate(registerSchema), async (req, res, next) => {
    try {
      const body = req.validated!.body as RegisterInput;
      const user = await authService.register(env, body);
      res.status(201).json(user);
    } catch (e) {
      next(e);
    }
  });

  router.post("/login", validate(loginSchema), async (req, res, next) => {
    try {
      const body = req.validated!.body as LoginInput;
      const result = await authService.login(env, body);
      res.json(result);
    } catch (e) {
      next(e);
    }
  });

  router.post("/refresh", validate(refreshSchema), async (req, res, next) => {
    try {
      const body = req.validated!.body as { refreshToken: string };
      const result = await authService.refresh(env, body.refreshToken);
      res.json(result);
    } catch (e) {
      next(e);
    }
  });

  router.post("/logout", validate(logoutSchema), async (req, res, next) => {
    try {
      const body = req.validated!.body as { refreshToken?: string };
      if (body.refreshToken) {
        await authService.logout(env, body.refreshToken);
      }
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  });

  return router;
}
