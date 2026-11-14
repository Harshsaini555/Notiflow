import mongoose from 'mongoose';
import { Notification, INotification } from '../models/notification.model';

export interface NotificationQueryResult {
  notifications: INotification[];
  total: number;
}

class NotificationRepository {
  async fetchByUserId(userId: string, page: number, limit: number): Promise<NotificationQueryResult> {
    try {
      const skip = (page - 1) * limit;
      
      const [notifications, total] = await Promise.all([
        Notification.find({ userId })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Notification.countDocuments({ userId })
      ]);

      return {
        notifications: notifications as INotification[],
        total
      };
    } catch (error) {
      console.error('[ERROR] Failed to fetch notifications:', error);
      throw error;
    }
  }

  async deleteAllByUserId(userId: string): Promise<number> {
    try {
      const result = await Notification.deleteMany({ userId });
      return result.deletedCount || 0;
    } catch (error) {
      console.error('[ERROR] Failed to delete notifications:', error);
      throw error;
    }
  }

  /**
   * Mark one notification READ or UNREAD — only if it belongs to the given userId.
   */
  async updateStatus(
    notificationId: string,
    userId: string,
    status: 'READ' | 'UNREAD'
  ): Promise<INotification | null> {
    try {
      const updated = await Notification.findOneAndUpdate(
        { _id: notificationId, userId },
        { $set: { status } },
        { new: true }
      ).lean();
      return updated as INotification | null;
    } catch (error) {
      console.error('[ERROR] Failed to update notification status:', error);
      throw error;
    }
  }

  /**
   * Mark ALL notifications READ for a given user.
   * Returns the number of documents modified.
   */
  async markAllRead(userId: string): Promise<number> {
    try {
      const result = await Notification.updateMany(
        { userId, status: 'UNREAD' },
        { $set: { status: 'READ' } }
      );
      return result.modifiedCount || 0;
    } catch (error) {
      console.error('[ERROR] Failed to mark all notifications read:', error);
      throw error;
    }
  }

  /**
   * Bulk action: mark read, mark unread, or delete a list of notification ids.
   * All ids must belong to userId — any id that does not belong is silently ignored
   * (Mongo filters by { _id: { $in: ids }, userId }).
   * Returns the count of affected documents.
   */
  async bulkAction(
    ids: string[],
    userId: string,
    action: 'read' | 'unread' | 'delete'
  ): Promise<number> {
    try {
      const objectIds = ids.map(id => new mongoose.Types.ObjectId(id));

      if (action === 'delete') {
        // Verify ownership: only delete ids that belong to userId
        const owned = await Notification.find(
          { _id: { $in: objectIds }, userId },
          { _id: 1 }
        ).lean();
        const ownedIds = owned.map((n: any) => n._id);
        if (ownedIds.length === 0) return 0;

        const result = await Notification.deleteMany({ _id: { $in: ownedIds } });
        return result.deletedCount || 0;
      }

      const newStatus = action === 'read' ? 'READ' : 'UNREAD';
      const result = await Notification.updateMany(
        { _id: { $in: objectIds }, userId },
        { $set: { status: newStatus } }
      );
      return result.modifiedCount || 0;
    } catch (error) {
      console.error('[ERROR] Failed to perform bulk action:', error);
      throw error;
    }
  }

  /**
   * Count unread notifications for a user.
   */
  async countUnread(userId: string): Promise<number> {
    try {
      return await Notification.countDocuments({ userId, status: 'UNREAD' });
    } catch (error) {
      console.error('[ERROR] Failed to count unread notifications:', error);
      throw error;
    }
  }

  /**
   * Fetch a single notification by id, enforcing userId ownership.
   */
  async findByIdAndUser(
    notificationId: string,
    userId: string
  ): Promise<INotification | null> {
    try {
      const notification = await Notification.findOne({
        _id: notificationId,
        userId,
      }).lean();
      return notification as INotification | null;
    } catch (error) {
      console.error('[ERROR] Failed to find notification by id and user:', error);
      throw error;
    }
  }
}

export const notificationRepository = new NotificationRepository();
