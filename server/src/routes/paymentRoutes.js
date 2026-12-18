import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';
import { createPayment, listBookingPayments, confirmPayment } from '../controllers/paymentController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware);
router.post('/:bookingId', requireRole('customer'), asyncHandler(createPayment));
router.post('/:bookingId/confirm', requireRole('customer'), asyncHandler(confirmPayment));
router.get('/:bookingId', requireRole('customer'), asyncHandler(listBookingPayments));

export default router;
