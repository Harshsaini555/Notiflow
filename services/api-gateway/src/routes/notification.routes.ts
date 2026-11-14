import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// ── Specific paths first (must come before /:id to avoid shadowing) ──────────
router.get('/unread-count', authMiddleware, notificationController.getUnreadCount);
router.post('/read-all', authMiddleware, notificationController.markAllRead);
router.post('/bulk-action', authMiddleware, notificationController.bulkAction);

// ── Generic list / delete all ─────────────────────────────────────────────────
router.get('/', authMiddleware, notificationController.getNotifications);
router.delete('/', authMiddleware, notificationController.deleteAllNotifications);

// ── Parameterised route (must come after specific paths) ──────────────────────
router.patch('/:id', authMiddleware, notificationController.markAsRead);

export { router as notificationRoutes };
