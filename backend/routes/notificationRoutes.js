import express from 'express';
import {
  getNotifications,
  createNotification,
  createDriverSosNotification,
  markNotificationRead,
  deleteNotification,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getNotifications)
  .post(authorize('admin'), createNotification);

router.post('/sos', authorize('driver', 'admin'), createDriverSosNotification);
router.put('/:id/read', markNotificationRead);
router.delete('/:id', authorize('admin'), deleteNotification);

export default router;
