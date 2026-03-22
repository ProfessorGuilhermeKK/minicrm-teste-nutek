import type { RegisterInput, LoginInput } from "../validators/auth.js";

declare global {
  namespace Express {
    interface Request {
      validated?: {
        body?: RegisterInput | LoginInput | { refreshToken: string };
      };
    }
  }
}

export {};
