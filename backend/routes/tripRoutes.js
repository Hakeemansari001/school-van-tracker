import express from 'express';
import {
  getTrips,
  getTripById,
  startTrip,
  updateTripStatus,
  triggerEmergencySOS,
  resolveEmergencySOS,
} from '../controllers/tripController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getTrips);
router.get('/:id', getTripById);
router.post('/start', authorize('driver'), startTrip);
router.put('/:id/status', authorize('driver', 'admin'), updateTripStatus);
router.post('/:id/sos', authorize('driver'), triggerEmergencySOS);
router.put('/:id/sos/resolve', authorize('driver', 'admin'), resolveEmergencySOS);

export default router;
