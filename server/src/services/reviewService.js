import { createReview, getReviewByBookingId, getReviewsByWorker, getReviewsByCustomer } from '../repositories/reviewRepository.js';
import { getBookingById, getBookingByPublicReference } from '../repositories/bookingRepository.js';
import { NotFoundError, ValidationError, ConflictError } from '../utils/errors.js';

export async function addReview(customerId, payload, photos = []) {
  const booking = typeof payload.bookingId === 'string' && !/^\\d+$/.test(payload.bookingId)
    ? await getBookingByPublicReference(payload.bookingId)
    : await getBookingById(payload.bookingId);
  if (!booking || booking.customer_id !== customerId) {
    throw new NotFoundError('Booking not found for review');
  }
  if (booking.status !== 'completed') {
    throw new ValidationError('Can only review completed bookings');
  }

  const existing = await getReviewByBookingId(booking.id);
  if (existing) {
    throw new ConflictError('This booking has already been reviewed');
  }

  try {
    return await createReview({
      bookingId: booking.id,
      customerId,
      workerProfileId: booking.worker_profile_id,
      rating: payload.rating,
      comment: payload.comment || null,
      photos,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ConflictError('This booking has already been reviewed');
    }
    throw error;
  }
}

export async function listWorkerReviews(workerProfileId) {
  return getReviewsByWorker(workerProfileId);
}

export async function listCustomerReviews(customerId) {
  return getReviewsByCustomer(customerId);
}
