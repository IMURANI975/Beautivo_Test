import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';
import {
  addMyFavorite,
  getMyFavoriteIds,
  getMyFavorites,
  removeMyFavorite,
} from '../controllers/favoriteController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware, requireRole('customer'));
router.get('/ids', asyncHandler(getMyFavoriteIds));
router.get('/', asyncHandler(getMyFavorites));
router.post('/:workerProfileId', asyncHandler(addMyFavorite));
router.delete('/:workerProfileId', asyncHandler(removeMyFavorite));

export default router;
