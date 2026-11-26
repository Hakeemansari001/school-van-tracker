import express from 'express';
import {
  getRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  deleteRoute,
} from '../controllers/routeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getRoutes)
  .post(authorize('admin'), createRoute);

router
  .route('/:id')
  .get(getRouteById)
  .put(authorize('admin'), updateRoute)
  .delete(authorize('admin'), deleteRoute);

export default router;
