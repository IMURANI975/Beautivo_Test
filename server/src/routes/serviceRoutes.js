import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';
import {
  getServices,
  getServiceById,
  getWorkerServices,
  getWorkerServicesByProfile,
  addServiceToWorker,
  updateWorkerService,
  deleteWorkerService,
} from '../controllers/serviceController.js';
import { validateWorkerService } from '../validators/serviceValidator.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(getServices));
router.get('/worker/:workerProfileId', asyncHandler(getWorkerServicesByProfile));

// Keep the static /me route ahead of the public /:id route.
router.get('/me', authMiddleware, requireRole('worker'), asyncHandler(getWorkerServices));
router.get('/:id', asyncHandler(getServiceById));

router.post('/', authMiddleware, requireRole('worker'), validateWorkerService, asyncHandler(addServiceToWorker));
router.put('/:id', authMiddleware, requireRole('worker'), validateWorkerService, asyncHandler(updateWorkerService));
router.delete('/:id', authMiddleware, requireRole('worker'), asyncHandler(deleteWorkerService));

export default router;
