import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';
import { getReviewPhoto, submitReview, getWorkerReviews, getCustomerReviews } from '../controllers/reviewController.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadReviewPhotos } from '../middleware/reviewPhotoUpload.js';
import { validateReview } from '../validators/reviewValidator.js';

const router = Router();

// Public: reviews are shown on professional profiles to signed-out visitors.
router.get('/worker/:workerProfileId', asyncHandler(getWorkerReviews));
router.get('/photos/:photoId', asyncHandler(getReviewPhoto));

router.use(authMiddleware);
router.post('/', requireRole('customer'), uploadReviewPhotos, validateReview, asyncHandler(submitReview));
router.get('/customer', requireRole('customer'), asyncHandler(getCustomerReviews));

export default router;
