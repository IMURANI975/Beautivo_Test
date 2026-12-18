import { initiatePayment, getBookingPayments, verifyPayment } from '../services/paymentService.js';

export async function createPayment(req, res) {
  const payment = await initiatePayment(req.user.userId, req.params.bookingId, req.body);
  res.status(201).json({ success: true, data: payment });
}

export async function listBookingPayments(req, res) {
  const payments = await getBookingPayments(req.user.userId, req.params.bookingId);
  res.json({ success: true, data: payments });
}

export async function confirmPayment(req, res) {
  const payment = await verifyPayment(req.user.userId, req.params.bookingId, req.body);
  res.json({ success: true, data: payment });
}
