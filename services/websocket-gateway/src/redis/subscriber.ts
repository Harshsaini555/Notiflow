import { redisConfig } from '../config/redis';
import { notificationHandler } from '../handlers/notification.handler';

class RedisSubscriber {
  private subscriber = redisConfig.getSubscriber();
  private activeSubscriptions: Set<string> = new Set();

  async start(): Promise<void> {
    this.subscriber.on('message', (channel: string, message: string) => {
      try {
        const userId = channel.split('.').pop();
        if (!userId) {
          console.error('[ERROR] Invalid channel format:', channel);
          return;
        }
        const notification = JSON.parse(message);
        notificationHandler.handleNotification(userId, notification);
      } catch (error) {
        console.error('[ERROR] Failed to process Redis message:', error);
      }
    });
    console.log('[INFO] Redis subscriber started (per-user subscription mode)');
  }

  async subscribeUser(userId: string): Promise<void> {
    const channel = `ws.notifications.${userId}`;
    if (!this.activeSubscriptions.has(userId)) {
      await this.subscriber.subscribe(channel);
      this.activeSubscriptions.add(userId);
      console.log(`[INFO] Subscribed to Redis channel for user ${userId}`);
    }
  }

  async unsubscribeUser(userId: string): Promise<void> {
    const channel = `ws.notifications.${userId}`;
    if (this.activeSubscriptions.has(userId)) {
      await this.subscriber.unsubscribe(channel);
      this.activeSubscriptions.delete(userId);
      console.log(`[INFO] Unsubscribed from Redis channel for user ${userId}`);
    }
  }

  async stop(): Promise<void> {
    try {
      for (const userId of this.activeSubscriptions) {
        await this.subscriber.unsubscribe(`ws.notifications.${userId}`);
      }
      this.activeSubscriptions.clear();
      console.log('[INFO] Redis subscriber stopped');
    } catch (error) {
      console.error('[ERROR] Error stopping Redis subscriber:', error);
    }
  }

  getActiveSubscriptionCount(): number {
    return this.activeSubscriptions.size;
  }
}

export const redisSubscriber = new RedisSubscriber();