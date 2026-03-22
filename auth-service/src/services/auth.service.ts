import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import type { Env } from "../config/env.js";
import { getRedis } from "../config/redis.js";
import { prisma } from "../lib/prisma.js";
import type { RegisterInput, LoginInput } from "../validators/auth.js";

const SALT_ROUNDS = 10;
const JWT_EXPIRES_IN = "15m";

export async function register(env: Env, input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }
  const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      password: hashedPassword,
    },
    select: { id: true, name: true, email: true, createdAt: true },
  });
  return user;
}

export async function login(env: Env, input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    throw new Error("INVALID_CREDENTIALS");
  }
  const refreshToken = randomUUID();
  const redis = getRedis(env);
  const ttlSeconds = env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60;
  await redis.setex(`refresh:${refreshToken}`, ttlSeconds, user.id);

  const accessToken = jwt.sign(
    { sub: user.id, email: user.email },
    env.JWT_SECRET,
    { algorithm: "HS256", expiresIn: JWT_EXPIRES_IN }
  );

  return {
    user: { id: user.id, name: user.name, email: user.email },
    accessToken,
    refreshToken,
    expiresIn: 900,
  };
}

export async function refresh(env: Env, refreshToken: string) {
  const redis = getRedis(env);
  const userId = await redis.get(`refresh:${refreshToken}`);
  if (!userId) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    await redis.del(`refresh:${refreshToken}`);
    throw new Error("INVALID_REFRESH_TOKEN");
  }
  const accessToken = jwt.sign(
    { sub: user.id, email: user.email },
    env.JWT_SECRET,
    { algorithm: "HS256", expiresIn: JWT_EXPIRES_IN }
  );
  return {
    accessToken,
    expiresIn: 900,
  };
}

export async function logout(env: Env, refreshToken: string): Promise<void> {
  const redis = getRedis(env);
  await redis.del(`refresh:${refreshToken}`);
}
