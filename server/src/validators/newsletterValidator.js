import { ValidationError } from '../utils/errors.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateNewsletterSubscribe(req, _res, next) {
  const { email } = req.body || {};
  const errors = [];

  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
    errors.push({ field: 'email', message: 'Valid email is required' });
  }

  if (errors.length > 0) {
    throw new ValidationError('Invalid subscription data', errors);
  }

  next();
}
