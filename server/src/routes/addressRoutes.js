import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { createAddress, getUserAddresses, getAddressById } from '../controllers/addressController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware);
router.post('/', asyncHandler(createAddress));
router.get('/', asyncHandler(getUserAddresses));
router.get('/:id', asyncHandler(getAddressById));

export default router;
