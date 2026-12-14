import { env } from "./env.js";
import { logger } from "./logger.js";

export interface CacheAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  incr(key: string, ttlSeconds?: number): Promise<number>;
  isReady(): boolean;
}

interface MemoryEntry {
  value: string;
  expiresAt: number | null;
}

export class MemoryCacheAdapter implements CacheAdapter {
  private readonly store = new Map<string, MemoryEntry>();

  isReady(): boolean {
    return true;
  }

  private getEntry(key: string): MemoryEntry | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== null && Date.now() >= entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry;
  }

  async get(key: string): Promise<string | null> {
    return this.getEntry(key)?.value ?? null;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const expiresAt = ttlSeconds && ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null;
    this.store.set(key, { value, expiresAt });
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  async incr(key: string, ttlSeconds?: number): Promise<number> {
    const existing = this.getEntry(key);
    const nextVal = existing ? Number.parseInt(existing.value, 10) + 1 : 1;
    const expiresAt =
      existing?.expiresAt ?? (ttlSeconds && ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null);
    this.store.set(key, { value: String(nextVal), expiresAt });
    return nextVal;
  }

  clear(): void {
    this.store.clear();
  }
}

export const cache: CacheAdapter = (() => {
  if (env.REDIS_URL) {
    logger.info("REDIS_URL provided; using in-memory fallback adapter until Redis client is attached");
  }
  return new MemoryCacheAdapter();
})();
