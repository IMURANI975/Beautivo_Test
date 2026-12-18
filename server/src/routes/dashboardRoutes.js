import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';
import { getCustomerDashboard, getWorkerDashboard, getAdminDashboard } from '../controllers/dashboardController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware);
router.get('/customer', requireRole('customer'), asyncHandler(getCustomerDashboard));
router.get('/worker', requireRole('worker'), asyncHandler(getWorkerDashboard));
router.get('/admin', requireRole('admin'), asyncHandler(getAdminDashboard));

export default router;
