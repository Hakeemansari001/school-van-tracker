import express from 'express';
import { markAttendance, getAttendance } from '../controllers/attendanceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getAttendance)
  .post(authorize('driver', 'admin'), markAttendance);

export default router;
