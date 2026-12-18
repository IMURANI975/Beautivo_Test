import { verifyAccessToken } from '../services/authService.js';
import { getWorkerProfileByUserId } from '../repositories/workerRepository.js';
import { getUserById } from '../repositories/userRepository.js';
import { AppError, UnauthorizedError, ForbiddenError } from '../utils/errors.js';

export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Authorization header missing'));
  }

  const token = authHeader.replace('Bearer ', '');
  let payload;

  try {
    payload = verifyAccessToken(token);
  } catch {
    return next(new UnauthorizedError('Invalid or expired access token'));
  }

  getUserById(payload.userId)
    .then((user) => {
      if (!user) {
        throw new UnauthorizedError('User not found');
      }
      if (user.status === 'suspended') {
        throw new ForbiddenError('This account has been suspended');
      }
      if (!user.is_verified) {
        throw new AppError(
          'Email verification is required before accessing this account',
          403,
          'EMAIL_VERIFICATION_REQUIRED'
        );
      }
      if (payload.role === 'worker') {
        return getWorkerProfileByUserId(payload.userId).then((profile) => {
          payload.workerProfileId = profile ? profile.id : null;
          req.user = payload;
          next();
        });
      }
      req.user = payload;
      next();
    })
    .catch(next);
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }
    if (req.user.role !== role) {
      return next(new ForbiddenError('Insufficient permissions'));
    }
    next();
  };
}
