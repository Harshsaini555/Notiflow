import Redis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

class RedisLockClient {
  private client: Redis;

  constructor() {
    this.client = new Redis(REDIS_URL, {
      retryStrategy: (times) => Math.min(times * 100, 3000),
      maxRetriesPerRequest: 3,
    });

    this.client.on('connect', () => console.log('[INFO] Cron Producer Redis connected'));
    this.client.on('error', (err) => console.error('[ERROR] Cron Producer Redis error:', err));
  }

  /**
   * Acquire a distributed lock using SET NX.
   * Returns true if lock was acquired, false if another instance holds it.
   */
  async acquireLock(lockKey: string, ttlSeconds: number): Promise<boolean> {
    const result = await this.client.set(lockKey, '1', 'EX', ttlSeconds, 'NX');
    return result === 'OK';
  }

  async releaseLock(lockKey: string): Promise<void> {
    await this.client.del(lockKey);
  }

  async disconnect(): Promise<void> {
    await this.client.quit();
  }
}

export const redisLockClient = new RedisLockClient();
