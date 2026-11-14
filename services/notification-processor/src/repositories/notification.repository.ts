import { Notification, INotification } from '../models/Notification.model';

export interface CreateNotificationData {
  userId: string;
  type: string;
  payload: Record<string, any>;
}

class NotificationRepository {
  async create(data: CreateNotificationData): Promise<INotification> {
    try {
      const notification = new Notification(data);
      const saved = await notification.save();
      console.log(`[INFO] Notification created: ${saved._id}`);
      return saved;
    } catch (error) {
      console.error('[ERROR] Failed to create notification:', error);
      throw error;
    }
  }

  async bulkCreate(docs: CreateNotificationData[]): Promise<INotification[]> {
    try {
      const notifications = await Notification.insertMany(docs, { ordered: false });
      console.log(`[INFO] Bulk created ${notifications.length} notifications`);
      return notifications as INotification[];
    } catch (error) {
      console.error('[ERROR] Failed to bulk create notifications:', error);
      throw error;
    }
  }
}

export const notificationRepository = new NotificationRepository();