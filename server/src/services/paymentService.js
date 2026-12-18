import { createPayment, getPaymentByBookingId, getLatestPaymentForBookingId, updatePaymentStatus } from '../repositories/paymentRepository.js';
import { getBookingById, getBookingByPublicReference, updateBookingPaymentStatus } from '../repositories/bookingRepository.js';
import { NotFoundError, ValidationError, ForbiddenError } from '../utils/errors.js';

export async function initiatePayment(customerId, bookingId, payload) {
  const booking = typeof bookingId === 'string' && !/^\\d+$/.test(bookingId)
    ? await getBookingByPublicReference(bookingId)
    : await getBookingById(bookingId);
  if (!booking) {
    throw new NotFoundError('Booking not found');
  }
  if (booking.customer_id !== customerId) {
    throw new ForbiddenError('Cannot pay for another customer booking');
  }
  if (booking.payment_status === 'paid') {
    throw new ValidationError('Booking already paid');
  }
  if (['cancelled', 'rejected'].includes(booking.status)) {
    throw new ValidationError('This booking can no longer be paid');
  }

  const amount = Number(payload.amount);
  if (Number.isNaN(amount) || amount <= 0 || amount !== Number(booking.total_amount)) {
    throw new ValidationError('Invalid payment amount');
  }

  const payment = await createPayment({
    bookingId: booking.id,
    amount,
    provider: payload.method || 'card',
    status: payload.autoComplete ? 'completed' : 'pending',
    providerPaymentId: payload.transactionReference || null,
    metadata: payload.metadata || null,
  });

  if (payload.autoComplete) {
    await updateBookingPaymentStatus(booking.id, 'paid');
  }

  return payment;
}

export async function verifyPayment(customerId, bookingId, payload) {
  const booking = typeof bookingId === 'string' && !/^\\d+$/.test(bookingId)
    ? await getBookingByPublicReference(bookingId)
    : await getBookingById(bookingId);
  if (!booking) {
    throw new NotFoundError('Booking not found');
  }
  if (booking.customer_id !== customerId) {
    throw new ForbiddenError('Cannot verify payment for another booking');
  }

  const payment = await getLatestPaymentForBookingId(booking.id);
  if (!payment) {
    throw new NotFoundError('No payment attempt found');
  }

  if (payment.status === 'completed') {
    return payment;
  }

  const success = payload.success === true || payload.providerStatus === 'success';
  const newStatus = success ? 'completed' : 'failed';

  await updatePaymentStatus(payment.id, newStatus);

  if (success) {
    await updateBookingPaymentStatus(booking.id, 'paid');
  }

  return { ...payment, status: newStatus };
}

export async function getBookingPayments(customerId, bookingId) {
  const booking = typeof bookingId === 'string' && !/^\\d+$/.test(bookingId)
    ? await getBookingByPublicReference(bookingId)
    : await getBookingById(bookingId);
  if (!booking) {
    throw new NotFoundError('Booking not found');
  }
  if (booking.customer_id !== customerId) {
    throw new ForbiddenError('Cannot access payments for another booking');
  }
  return getPaymentByBookingId(booking.id);
}
