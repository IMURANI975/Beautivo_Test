import {
  createBookingForCustomer,
  listCustomerBookings,
  listWorkerBookings,
  listCustomerBookingHistory,
  listWorkerBookingHistory,
  updateBookingStatusByWorker,
  getBookingForUser,
  cancelBookingByCustomer,
} from '../services/bookingService.js';

function publicBooking(value) {
  if (Array.isArray(value)) return value.map(publicBooking);
  if (!value || typeof value !== 'object') return value;
  const safe = { ...value };
  delete safe.id;
  delete safe.customer_id;
  delete safe.worker_profile_id;
  delete safe.address_id;
  if (safe.bookings) safe.bookings = publicBooking(safe.bookings);
  return safe;
}

export async function getCustomerBookings(req, res) {
  const bookings = await listCustomerBookings(req.user.userId, req.query.status);
  res.json({ success: true, data: publicBooking(bookings) });
}

export async function getWorkerBookings(req, res) {
  const bookings = await listWorkerBookings(req.user.workerProfileId, req.query.status);
  res.json({ success: true, data: publicBooking(bookings) });
}

export async function getCustomerBookingHistory(req, res) {
  const data = await listCustomerBookingHistory(req.user.userId, req.query);
  res.json({ success: true, data: publicBooking(data) });
}

export async function getWorkerBookingHistory(req, res) {
  const data = await listWorkerBookingHistory(req.user.workerProfileId, req.query);
  res.json({ success: true, data: publicBooking(data) });
}

export async function getBookingDetails(req, res) {
  const booking = await getBookingForUser(req.user.userId, req.params.id);
  res.json({ success: true, data: publicBooking(booking) });
}

export async function bookService(req, res) {
  const booking = await createBookingForCustomer(req.user.userId, req.body);
  res.status(201).json({ success: true, data: publicBooking(booking) });
}

export async function cancelBooking(req, res) {
  await cancelBookingByCustomer(req.user.userId, req.params.id);
  res.json({ success: true, data: { message: 'Booking cancelled' } });
}

export async function changeBookingStatus(req, res) {
  await updateBookingStatusByWorker(req.params.id, req.body.status, req.user.workerProfileId);
  res.json({ success: true, data: { message: 'Booking status updated' } });
}
