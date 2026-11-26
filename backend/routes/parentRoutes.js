import express from 'express';
import {
  getParents,
  getParentById,
  createParent,
  updateParent,
  deleteParent,
} from '../controllers/parentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(authorize('admin'), getParents)
  .post(authorize('admin'), createParent);

router
  .route('/:id')
  .get(authorize('admin', 'parent'), getParentById)
  .put(authorize('admin', 'parent'), updateParent)
  .delete(authorize('admin'), deleteParent);

export default router;
