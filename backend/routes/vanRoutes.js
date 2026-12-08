import express from 'express';
import {
  getVans,
  getVanById,
  createVan,
  updateVan,
  updateVanDriverStatus,
  deleteVan,
} from '../controllers/vanController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getVans)
  .post(authorize('admin'), createVan);

router.put('/:id/driver-status', authorize('driver', 'admin'), updateVanDriverStatus);

router
  .route('/:id')
  .get(getVanById)
  .put(authorize('admin'), updateVan)
  .delete(authorize('admin'), deleteVan);

export default router;
