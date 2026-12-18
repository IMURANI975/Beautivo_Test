import { getReviewPhotoById } from '../repositories/reviewRepository.js';
import { addReview, listWorkerReviews, listCustomerReviews } from '../services/reviewService.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

export async function submitReview(req, res) {
  const review = await addReview(req.user.userId, req.body, req.files || []);
  res.status(201).json({ success: true, data: review });
}

export async function getWorkerReviews(req, res) {
  const reviews = await listWorkerReviews(req.params.workerProfileId);
  res.json({ success: true, data: reviews });
}

export async function getCustomerReviews(req, res) {
  const reviews = await listCustomerReviews(req.user.userId);
  res.json({ success: true, data: reviews });
}

export async function getReviewPhoto(req, res) {
  const photoId = Number(req.params.photoId);
  if (!Number.isSafeInteger(photoId) || photoId < 1) {
    throw new ValidationError('Photo ID must be a positive integer');
  }
  const photo = await getReviewPhotoById(photoId);
  if (!photo) throw new NotFoundError('Review photo not found');
  res.set({
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  });
  res.type(photo.mime_type).send(photo.image_data);
}
