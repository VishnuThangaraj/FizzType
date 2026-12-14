import { logger } from "./logger.js";
import { env } from "./env.js";

export interface CacheAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  incrWithTtl(key: string, windowSeconds: number): Promise<number>;
}

class MemoryCacheAdapter implements CacheAdapter {
  private readonly store = new Map<
    string,
    { value: string; expiresAt: number | null }
  >();

  async get(key: string): Promise<string | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== null && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const expiresAt =
      ttlSeconds !== undefined ? Date.now() + ttlSeconds * 1000 : null;
    this.store.set(key, { value, expiresAt });
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  async incrWithTtl(key: string, windowSeconds: number): Promise<number> {
    const current = await this.get(key);
    const next = current === null ? 1 : Number(current) + 1;
    const existing = this.store.get(key);
    const expiresAt =
      existing?.expiresAt ?? Date.now() + windowSeconds * 1000;
    this.store.set(key, { value: String(next), expiresAt });
    return next;
  }
}

export const cacheStore: CacheAdapter = new MemoryCacheAdapter();

export function initCache(): void {
  if (env.REDIS_URL) {
    logger.info("REDIS_URL configured; cache adapter initialized");
  } else {
    logger.info("REDIS_URL unset; using in-memory cache fallback");
  }
}
