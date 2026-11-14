import { Response } from 'express';
import Joi from 'joi';
import { adminEventService } from '@/services/adminEvent.service';
import { ResponseUtil } from '@/utils/response';
import { asyncHandler } from '@/middlewares/error.middleware';
import { AuthenticatedRequest } from '@/middlewares/auth.middleware';
import { Notification } from '@/models/notification.model';
import { User } from '@/models/user.model';

const ADMIN_EVENT_TYPES = ['SYSTEM_ALERT', 'FEATURE_ANNOUNCEMENT', 'MAINTENANCE_NOTICE', 'SERVICE_OUTAGE'] as const;
type AdminEventType = typeof ADMIN_EVENT_TYPES[number];

const adminEventSchema = Joi.object({
  type: Joi.string().valid(...ADMIN_EVENT_TYPES).required(),
  message: Joi.string().min(1).required(),
});

class AdminController {
  createEvent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    // Verify ADMIN role
    if (!req.user || req.user.role !== 'ADMIN') {
      return ResponseUtil.error(res, 'Admin access required', 403, 'FORBIDDEN');
    }

    // Validate request body
    const { error, value } = adminEventSchema.validate(req.body);
    if (error) {
      return ResponseUtil.error(res, error.details[0].message, 400, 'VALIDATION_ERROR');
    }

    const { type, message } = value as { type: AdminEventType; message: string };

    await adminEventService.createSystemEvent(type, message);

    return ResponseUtil.accepted(res, 'Admin event accepted for processing');
  });

  // ─── GET /admin/stats ──────────────────────────────────────────────────────
  getStats = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    // Verify ADMIN role
    if (!req.user || req.user.role !== 'ADMIN') {
      return ResponseUtil.error(res, 'Admin access required', 403, 'FORBIDDEN');
    }

    try {
      const [totalNotifications, unreadNotifications, userCount] = await Promise.all([
        Notification.countDocuments({}),
        Notification.countDocuments({ status: 'UNREAD' }),
        User.countDocuments({}),
      ]);

      return ResponseUtil.success(
        res,
        {
          totalNotifications,
          unreadNotifications,
          userCount,
          timestamp: new Date().toISOString(),
        },
        'Stats retrieved successfully'
      );
    } catch (error) {
      console.error('[ERROR] Failed to retrieve admin stats:', error);
      return ResponseUtil.internalError(res, 'Failed to retrieve stats');
    }
  });
}

export const adminController = new AdminController();
