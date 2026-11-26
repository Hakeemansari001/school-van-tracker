import express from 'express';
import { updateLocation, getLatestLocation, getLocationHistory } from '../controllers/locationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('driver'), updateLocation);
router.get('/latest/:tripId', getLatestLocation);
router.get('/history/:tripId', getLocationHistory);

export default router;
