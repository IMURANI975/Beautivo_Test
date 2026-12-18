import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  register,
  login,
  refreshToken,
  logout,
  me,
  verifyEmail,
  resendVerification,
} from '../controllers/authController.js';
import {
  validateRegister,
  validateLogin,
  validateEmailVerification,
  validateResendVerification,
} from '../validators/authValidator.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const verificationLimiterMessage = {
  success: false,
  error: {
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many verification requests. Please try again later.',
  },
};

const verifyRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: verificationLimiterMessage,
});

const registerRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: verificationLimiterMessage,
});

const resendRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: verificationLimiterMessage,
});

router.post('/register', registerRateLimiter, validateRegister, asyncHandler(register));
router.post('/login', validateLogin, asyncHandler(login));
router.post('/verify-email', verifyRateLimiter, validateEmailVerification, asyncHandler(verifyEmail));
router.post('/resend-verification', resendRateLimiter, validateResendVerification, asyncHandler(resendVerification));
router.post('/refresh', asyncHandler(refreshToken));
router.get('/me', authMiddleware, asyncHandler(me));
router.post('/logout', authMiddleware, asyncHandler(logout));

export default router;
