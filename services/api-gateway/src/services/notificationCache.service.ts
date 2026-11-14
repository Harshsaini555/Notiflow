import { redisClient } from '@/config/redis';

const CACHE_TTL_SECONDS = 60;

class NotificationCacheService {
  private buildKey(userId: string, page: number, limit: number): string {
    return `notifications:${userId}:page:${page}:limit:${limit}`;
  }

  async get<T>(userId: string, page: number, limit: number): Promise<T | null> {
    try {
      const key = this.buildKey(userId, page, limit);
      const cached = await redisClient.get(key);
      if (cached) {
        console.log(`[INFO] Cache HIT for user ${userId} page ${page}`);
        return JSON.parse(cached) as T;
      }
      console.log(`[INFO] Cache MISS for user ${userId} page ${page}`);
      return null;
    } catch (error) {
      console.warn('[WARN] Cache get failed, falling back to DB:', error);
      return null;
    }
  }

  async set<T>(userId: string, page: number, limit: number, data: T): Promise<void> {
    try {
      const key = this.buildKey(userId, page, limit);
      await redisClient.setEx(key, CACHE_TTL_SECONDS, JSON.stringify(data));
    } catch (error) {
      console.warn('[WARN] Cache set failed:', error);
    }
  }

  async invalidate(userId: string): Promise<void> {
    try {
      // Invalidate common pages on write operations
      const keys = [
        this.buildKey(userId, 1, 20),
        this.buildKey(userId, 1, 50),
        this.buildKey(userId, 1, 100),
      ];
      await Promise.all(keys.map(k => redisClient.del(k)));
      console.log(`[INFO] Cache invalidated for user ${userId}`);
    } catch (error) {
      console.warn('[WARN] Cache invalidation failed:', error);
    }
  }
}

export const notificationCacheService = new NotificationCacheService();
