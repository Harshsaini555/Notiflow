import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.post('/events', authMiddleware, adminController.createEvent);
router.get('/stats', authMiddleware, adminController.getStats);

export { router as adminRoutes };
