import { Redis } from "@upstash/redis";

const hasRedis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN;

const redis = hasRedis
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
  : null;

class MemoryCache {
  private cache = new Map<string, { value: any; expiresAt: number }>();

  async get<T>(key: string): Promise<T | null> {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return item.value as T;
  }

  async set(key: string, value: any, options?: { ex?: number }): Promise<string> {
    const ttlSeconds = options?.ex ?? 300; // default 5 minutes
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
    return "OK";
  }

  async keys(pattern: string): Promise<string[]> {
    const matched: string[] = [];
    const cleanPattern = pattern.replace("*", "");
    for (const key of this.cache.keys()) {
      if (key.includes(cleanPattern)) {
        matched.push(key);
      }
    }
    return matched;
  }

  async del(key: string): Promise<number> {
    const existed = this.cache.has(key);
    this.cache.delete(key);
    return existed ? 1 : 0;
  }
}

const memoryCache = new MemoryCache();

export const cache = {
  async get<T>(key: string): Promise<T | null> {
    if (redis) {
      try {
        const val = await redis.get<T>(key);
        if (val !== null) return val;
      } catch (err) {
        console.warn("Redis get failed, falling back to memory cache:", err);
      }
    }
    return await memoryCache.get<T>(key);
  },

  async set(key: string, value: any, options?: { ex?: number }): Promise<string> {
    if (redis) {
      try {
        const ttl = options?.ex;
        if (ttl !== undefined) {
          await redis.set(key, JSON.stringify(value), { ex: ttl });
        } else {
          await redis.set(key, JSON.stringify(value));
        }
        return "OK";
      } catch (err) {
        console.warn("Redis set failed, falling back to memory cache:", err);
      }
    }
    return await memoryCache.set(key, value, options);
  },

  async keys(pattern: string): Promise<string[]> {
    if (redis) {
      try {
        return await redis.keys(pattern);
      } catch (err) {
        console.warn("Redis keys failed, falling back to memory cache:", err);
      }
    }
    return await memoryCache.keys(pattern);
  },

  async del(key: string): Promise<number> {
    if (redis) {
      try {
        return await redis.del(key);
      } catch (err) {
        console.warn("Redis del failed, falling back to memory cache:", err);
      }
    }
    return await memoryCache.del(key);
  }
};
