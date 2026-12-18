import { Router } from 'express';
import { registerProfile, getOwnProfile, updateProfile, searchWorkerProfiles, getPublicWorkerProfile } from '../controllers/workerController.js';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';
import { validateWorkerProfile } from '../validators/workerValidator.js';
import { validateWorkerLocation } from '../validators/workerLocationValidator.js';
import {
  createMyLocation,
  deleteMyLocation,
  getMyLocation,
  getPublicLocationByWorkerId,
  getPublicServiceAreaMapCenter,
  reverseGeocodeMyLocation,
  searchMyLocation,
  updateMyLocation,
} from '../controllers/workerLocationController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(searchWorkerProfiles));
router.get('/public/:id', asyncHandler(getPublicWorkerProfile));
router.get('/me/location', authMiddleware, requireRole('worker'), asyncHandler(getMyLocation));
router.get('/me/location/search', authMiddleware, requireRole('worker'), asyncHandler(searchMyLocation));
router.get('/me/location/reverse', authMiddleware, requireRole('worker'), asyncHandler(reverseGeocodeMyLocation));
router.post('/me/location', authMiddleware, requireRole('worker'), validateWorkerLocation, asyncHandler(createMyLocation));
router.put('/me/location', authMiddleware, requireRole('worker'), validateWorkerLocation, asyncHandler(updateMyLocation));
router.delete('/me/location', authMiddleware, requireRole('worker'), asyncHandler(deleteMyLocation));
router.get('/:id/location/area-map', asyncHandler(getPublicServiceAreaMapCenter));
router.get('/:id/location', asyncHandler(getPublicLocationByWorkerId));

router.post('/', authMiddleware, requireRole('worker'), validateWorkerProfile, asyncHandler(registerProfile));
router.get('/me', authMiddleware, requireRole('worker'), asyncHandler(getOwnProfile));
router.put('/me', authMiddleware, requireRole('worker'), validateWorkerProfile, asyncHandler(updateProfile));

export default router;
