import { Response } from 'express';
import mongoose from 'mongoose';
import { ResponseUtil } from '../utils/response';
import { asyncHandler } from '../middlewares/error.middleware';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { notificationRepository } from '../repositories/notification.repository';
import { notificationCacheService } from '../services/notificationCache.service';

class NotificationController {
  // ─── GET /notifications ──────────────────────────────────────────────────────
  getNotifications = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    console.log('[DEBUG] API Gateway notification endpoint called');
    console.log('[DEBUG] Request headers:', req.headers.authorization?.substring(0, 30));
    
    // Only USER role can access notifications
    if (!req.user || req.user.role !== 'USER') {
      console.log('[DEBUG] Access denied - role check failed:', req.user?.role);
      return ResponseUtil.error(res, 'Access denied. USER role required.', 403, 'FORBIDDEN');
    }

    // userId must come from JWT, not query params
    const userId = req.user.userId;
    if (!userId) {
      console.log('[DEBUG] No userId in token');
      return ResponseUtil.unauthorized(res, 'Invalid token: missing userId');
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100); // Cap at 100

    try {
      // Try Redis cache first
      const cached = await notificationCacheService.get<{ data: any[]; page: number; limit: number; total: number }>(userId, page, limit);
      if (cached) {
        return ResponseUtil.success(res, cached, 'Notifications retrieved successfully');
      }

      console.log('[DEBUG] Fetching notifications for userId:', userId);

      const { notifications, total } = await notificationRepository.fetchByUserId(userId, page, limit);
      
      console.log('[DEBUG] Found notifications:', {
        count: notifications.length,
        total,
        userId,
        sampleNotification: notifications[0] ? {
          id: notifications[0]._id,
          userId: notifications[0].userId,
          type: notifications[0].type
        } : null
      });

      const result = {
        data: notifications.map(notification => ({
          id: notification._id.toString(),
          userId: notification.userId,
          type: notification.type,
          payload: notification.payload,
          status: notification.status,
          createdAt: notification.createdAt
        })),
        page,
        limit,
        total
      };

      // Store result in cache
      await notificationCacheService.set(userId, page, limit, result);

      return ResponseUtil.success(res, result, 'Notifications retrieved successfully');
    } catch (error) {
      console.error('[ERROR] Failed to fetch notifications for user:', userId, error);
      return ResponseUtil.internalError(res, 'Failed to retrieve notifications');
    }
  });

  // ─── DELETE /notifications ───────────────────────────────────────────────────
  deleteAllNotifications = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    console.log('[DEBUG] Delete all notifications endpoint called');
    
    // Only USER role can delete notifications
    if (!req.user || req.user.role !== 'USER') {
      console.log('[DEBUG] Access denied - role check failed:', req.user?.role);
      return ResponseUtil.error(res, 'Access denied. USER role required.', 403, 'FORBIDDEN');
    }

    const userId = req.user.userId;
    if (!userId) {
      console.log('[DEBUG] No userId in token');
      return ResponseUtil.unauthorized(res, 'Invalid token: missing userId');
    }

    try {
      console.log('[DEBUG] Deleting all notifications for userId:', userId);
      
      const deletedCount = await notificationRepository.deleteAllByUserId(userId);
      
      console.log('[DEBUG] Deleted notifications count:', deletedCount);

      // Invalidate cache on delete
      await notificationCacheService.invalidate(userId);

      return ResponseUtil.success(res, { deletedCount }, 'All notifications deleted successfully');
    } catch (error) {
      console.error('[ERROR] Failed to delete notifications for user:', userId, error);
      return ResponseUtil.internalError(res, 'Failed to delete notifications');
    }
  });

  // ─── GET /notifications/unread-count ─────────────────────────────────────────
  getUnreadCount = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    console.log('[DEBUG] Get unread count endpoint called');

    if (!req.user || req.user.role !== 'USER') {
      return ResponseUtil.error(res, 'Access denied. USER role required.', 403, 'FORBIDDEN');
    }

    const userId = req.user.userId;
    if (!userId) {
      return ResponseUtil.unauthorized(res, 'Invalid token: missing userId');
    }

    try {
      const unreadCount = await notificationRepository.countUnread(userId);
      return ResponseUtil.success(res, { unreadCount }, 'Unread count retrieved successfully');
    } catch (error) {
      console.error('[ERROR] Failed to get unread count for user:', userId, error);
      return ResponseUtil.internalError(res, 'Failed to retrieve unread count');
    }
  });

  // ─── PATCH /notifications/:id ─────────────────────────────────────────────────
  markAsRead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    console.log('[DEBUG] Mark as read endpoint called');

    if (!req.user || req.user.role !== 'USER') {
      return ResponseUtil.error(res, 'Access denied. USER role required.', 403, 'FORBIDDEN');
    }

    const userId = req.user.userId;
    if (!userId) {
      return ResponseUtil.unauthorized(res, 'Invalid token: missing userId');
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return ResponseUtil.error(res, 'Invalid notification id', 400, 'VALIDATION_ERROR');
    }

    const { status } = req.body as { status?: string };
    if (status !== 'READ' && status !== 'UNREAD') {
      return ResponseUtil.error(
        res,
        'Invalid status. Must be "READ" or "UNREAD".',
        400,
        'VALIDATION_ERROR'
      );
    }

    try {
      const updated = await notificationRepository.updateStatus(id, userId, status);
      if (!updated) {
        return ResponseUtil.notFound(res, 'Notification not found or access denied');
      }

      // Invalidate cache after mutation
      await notificationCacheService.invalidate(userId);

      return ResponseUtil.success(
        res,
        {
          id: (updated._id as any).toString(),
          status: updated.status,
        },
        `Notification marked as ${status.toLowerCase()} successfully`
      );
    } catch (error) {
      console.error('[ERROR] Failed to update notification status:', error);
      return ResponseUtil.internalError(res, 'Failed to update notification status');
    }
  });

  // ─── POST /notifications/read-all ────────────────────────────────────────────
  markAllRead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    console.log('[DEBUG] Mark all read endpoint called');

    if (!req.user || req.user.role !== 'USER') {
      return ResponseUtil.error(res, 'Access denied. USER role required.', 403, 'FORBIDDEN');
    }

    const userId = req.user.userId;
    if (!userId) {
      return ResponseUtil.unauthorized(res, 'Invalid token: missing userId');
    }

    try {
      const updatedCount = await notificationRepository.markAllRead(userId);

      // Invalidate cache after mutation
      await notificationCacheService.invalidate(userId);

      return ResponseUtil.success(
        res,
        { updatedCount },
        'All notifications marked as read successfully'
      );
    } catch (error) {
      console.error('[ERROR] Failed to mark all notifications read for user:', userId, error);
      return ResponseUtil.internalError(res, 'Failed to mark all notifications as read');
    }
  });

  // ─── POST /notifications/bulk-action ─────────────────────────────────────────
  bulkAction = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    console.log('[DEBUG] Bulk action endpoint called');

    if (!req.user || req.user.role !== 'USER') {
      return ResponseUtil.error(res, 'Access denied. USER role required.', 403, 'FORBIDDEN');
    }

    const userId = req.user.userId;
    if (!userId) {
      return ResponseUtil.unauthorized(res, 'Invalid token: missing userId');
    }

    const { ids, action } = req.body as { ids?: string[]; action?: string };

    // Validate ids
    if (!Array.isArray(ids) || ids.length === 0) {
      return ResponseUtil.error(res, '"ids" must be a non-empty array', 400, 'VALIDATION_ERROR');
    }
    for (const id of ids) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return ResponseUtil.error(
          res,
          `Invalid notification id: ${id}`,
          400,
          'VALIDATION_ERROR'
        );
      }
    }

    // Validate action
    if (action !== 'read' && action !== 'unread' && action !== 'delete') {
      return ResponseUtil.error(
        res,
        'Invalid action. Must be "read", "unread", or "delete".',
        400,
        'VALIDATION_ERROR'
      );
    }

    try {
      const affectedCount = await notificationRepository.bulkAction(ids, userId, action);

      // Invalidate cache after mutation
      await notificationCacheService.invalidate(userId);

      const actionLabel =
        action === 'delete' ? 'deleted' : action === 'read' ? 'marked as read' : 'marked as unread';

      return ResponseUtil.success(
        res,
        { affectedCount },
        `Notifications ${actionLabel} successfully`
      );
    } catch (error) {
      console.error('[ERROR] Failed to perform bulk action for user:', userId, error);
      return ResponseUtil.internalError(res, 'Failed to perform bulk action');
    }
  });
}

export const notificationController = new NotificationController();
