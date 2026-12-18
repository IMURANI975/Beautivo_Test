import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';
import {
  listBookings,
  listUsers,
  updateUserStatus,
  listWorkerApprovals,
  updateWorkerApproval,
} from '../controllers/adminController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware, requireRole('admin'));
router.get('/users', asyncHandler(listUsers));
router.patch('/users/:id/status', asyncHandler(updateUserStatus));
router.get('/bookings', asyncHandler(listBookings));
router.get('/workers/approvals', asyncHandler(listWorkerApprovals));
router.patch('/workers/:id/approval', asyncHandler(updateWorkerApproval));

export default router;
