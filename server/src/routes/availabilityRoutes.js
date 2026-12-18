import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';
import {
  createBreak,
  createTimeOff,
  createWorkingHour,
  deleteBreak,
  deleteTimeOff,
  deleteWorkingHour,
  getBreaks,
  getTimeOff,
  getWorkingHours,
  updateBreak,
  updateTimeOff,
  updateWorkingHour,
} from '../controllers/availabilityController.js';
import { validateAvailabilityEntry } from '../validators/availabilityValidator.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authMiddleware, requireRole('worker'));

router.get('/working-hours', asyncHandler(getWorkingHours));
router.post('/working-hours', validateAvailabilityEntry, asyncHandler(createWorkingHour));
router.put('/working-hours/:id', validateAvailabilityEntry, asyncHandler(updateWorkingHour));
router.delete('/working-hours/:id', asyncHandler(deleteWorkingHour));

router.get('/breaks', asyncHandler(getBreaks));
router.post('/breaks', validateAvailabilityEntry, asyncHandler(createBreak));
router.put('/breaks/:id', validateAvailabilityEntry, asyncHandler(updateBreak));
router.delete('/breaks/:id', asyncHandler(deleteBreak));

router.get('/time-off', asyncHandler(getTimeOff));
router.post('/time-off', validateAvailabilityEntry, asyncHandler(createTimeOff));
router.put('/time-off/:id', validateAvailabilityEntry, asyncHandler(updateTimeOff));
router.delete('/time-off/:id', asyncHandler(deleteTimeOff));

export default router;
