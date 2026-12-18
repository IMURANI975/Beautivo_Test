import { ValidationError } from '../utils/errors.js';

export function validateReview(req, _res, next) {
  const bookingId = Number(req.body.bookingId);
  const rating = Number(req.body.rating);
  const comment = typeof req.body.comment === 'string' ? req.body.comment.trim() : '';
  const errors = [];

  if (!Number.isSafeInteger(bookingId) || bookingId < 1) {
    errors.push({ field: 'bookingId', message: 'A valid booking ID is required' });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push({ field: 'rating', message: 'Rating must be a whole number from 1 to 5' });
  }
  if (comment.length > 2000) {
    errors.push({ field: 'comment', message: 'Review text must be 2000 characters or fewer' });
  }
  if (errors.length) {
    throw new ValidationError('Invalid review data', errors);
  }

  req.body.bookingId = bookingId;
  req.body.rating = rating;
  req.body.comment = comment;
  next();
}
