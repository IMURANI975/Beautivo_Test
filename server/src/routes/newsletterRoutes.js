import { Router } from 'express';
import { subscribe } from '../controllers/newsletterController.js';
import { validateNewsletterSubscribe } from '../validators/newsletterValidator.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.post('/subscribe', validateNewsletterSubscribe, asyncHandler(subscribe));

export default router;
