import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';
import { validateBooking } from '../validators/bookingValidator.js';
import {
  bookService,
  changeBookingStatus,
  getCustomerBookings,
  getWorkerBookings,
  getCustomerBookingHistory,
  getWorkerBookingHistory,
  getBookingDetails,
  cancelBooking,
} from '../controllers/bookingController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware);

router.get('/customer', requireRole('customer'), asyncHandler(getCustomerBookings));
router.get('/worker', requireRole('worker'), asyncHandler(getWorkerBookings));
router.get('/customer/history', requireRole('customer'), asyncHandler(getCustomerBookingHistory));
router.get('/worker/history', requireRole('worker'), asyncHandler(getWorkerBookingHistory));
router.put('/:id/cancel', requireRole('customer'), asyncHandler(cancelBooking));
router.get('/:id', asyncHandler(getBookingDetails));
router.post('/', requireRole('customer'), validateBooking, asyncHandler(bookService));
router.put('/:id/status', requireRole('worker'), asyncHandler(changeBookingStatus));

export default router;
