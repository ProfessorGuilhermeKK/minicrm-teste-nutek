import Redis from "ioredis";
import type { Env } from "./env.js";

let redis: Redis | null = null;

export function getRedis(env: Env): Redis {
  if (!redis) {
    redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
  }
  return redis;
}

export async function closeRedis(): Promise<void> {
  if (redis) {
    await redis.quit();
    redis = null;
  }
}
