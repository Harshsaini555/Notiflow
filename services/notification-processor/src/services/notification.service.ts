import { NotificationEvent } from '../dto/NotificationEvent.dto';
import { NotificationIntent } from '../handlers/systemAlert.handler';
import { notificationRepository } from '../repositories/notification.repository';
import { redisClient } from '../infra/redis.client';

class NotificationService {
  async processNotification(event: NotificationEvent): Promise<void> {
    const { eventId, userId, type, payload } = event;

    try {
      // Create notification in MongoDB
      const notification = await notificationRepository.create({
        userId,
        type,
        payload,
      });

      console.log(`[INFO] Notification processed: ${eventId}`);

      // Trigger real-time delivery via Redis Pub/Sub
      try {
        await redisClient.publishNotification(userId, {
          id: notification._id.toString(),
          userId: notification.userId,
          type: notification.type,
          payload: notification.payload,
          createdAt: notification.createdAt,
        });

        console.log(`[INFO] Real-time notification published for ${userId}`);
      } catch (redisError) {
        // Redis failure is not critical - notification is already persisted
        console.warn(`[WARN] Failed to publish real-time notification for ${eventId}:`, redisError);
      }

    } catch (error) {
      console.error(`[ERROR] Failed to process notification ${eventId}:`, error);
      throw error;
    }
  }

  async processFanOutIntents(eventId: string, intents: NotificationIntent[]): Promise<void> {
    console.log(`[INFO] Processing fan-out for ${intents.length} users`);
    const BATCH_SIZE = 500;
    let successCount = 0;
    let failureCount = 0;

    for (let i = 0; i < intents.length; i += BATCH_SIZE) {
      const batch = intents.slice(i, i + BATCH_SIZE);

      // Bulk insert all notifications for this batch in one MongoDB call
      const notifications = await notificationRepository.bulkCreate(
        batch.map(intent => ({ userId: intent.userId, type: intent.type, payload: intent.payload }))
      );

      // Parallel Redis publishes for the batch
      const results = await Promise.allSettled(
        notifications.map(n =>
          redisClient.publishNotification(n.userId, {
            id: n._id.toString(),
            userId: n.userId,
            type: n.type,
            payload: n.payload,
            createdAt: n.createdAt,
          })
        )
      );

      results.forEach(r => {
        if (r.status === 'fulfilled') successCount++;
        else {
          failureCount++;
          console.warn('[WARN] Redis publish failed for one user in batch:', r.reason);
        }
      });
    }

    console.log(`[INFO] Fan-out completed for event ${eventId}: ${successCount} success, ${failureCount} failures`);

    if (failureCount > intents.length * 0.1) {
      throw new Error(`Fan-out had high failure rate: ${failureCount}/${intents.length} failed`);
    }
  }
}

export const notificationService = new NotificationService();