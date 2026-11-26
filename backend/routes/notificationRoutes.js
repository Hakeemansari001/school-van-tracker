import express from 'express';
import {
  getNotifications,
  createNotification,
  markNotificationRead,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getNotifications)
  .post(authorize('admin'), createNotification);

router.put('/:id/read', markNotificationRead);

export default router;
