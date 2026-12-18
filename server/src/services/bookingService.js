import {
  getBookingById,
  getBookingByPublicReference,
  getBookingsByWorker,
  getBookingsByCustomer,
  getCustomerBookingHistory,
  getWorkerBookingHistory,
  getBookingsForWorkerOnDate,
  updateBookingStatus,
  updateBookingPaymentStatus,
} from '../repositories/bookingRepository.js';
import { getWorkerProfileById } from '../repositories/workerRepository.js';
import { getWorkerServiceById } from '../repositories/serviceRepository.js';
import { getAddressById } from '../repositories/addressRepository.js';
import { NotFoundError, ValidationError, ConflictError, ForbiddenError } from '../utils/errors.js';
import { getPool } from '../config/database.js';
import { queueBookingNotifications } from '../repositories/appointmentNotificationRepository.js';
import { processDueAppointmentNotifications } from './appointmentNotificationService.js';
import { v4 as uuidv4 } from 'uuid';

function parseTime(time) {
  return time.split(':').map(Number);
}

function isTimeOverlap(existingStart, existingEnd, newStart, newEnd) {
  return newStart < existingEnd && existingStart < newEnd;
}

function toMinutes(time) {
  const [hour, minute] = parseTime(time);
  return hour * 60 + minute;
}

export async function listWorkerBookings(workerProfileId, status) {
  return getBookingsByWorker(workerProfileId, status);
}

export async function listCustomerBookings(customerId, status) {
  return getBookingsByCustomer(customerId, status);
}

const bookingStatuses = new Set(['pending', 'confirmed', 'completed', 'rejected', 'cancelled']);

function parseHistoryOptions({ status = '', page = '1', limit = '10' } = {}) {
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);
  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    throw new ValidationError('Page must be a positive integer');
  }
  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    throw new ValidationError('Limit must be an integer between 1 and 100');
  }
  if (status && !bookingStatuses.has(status)) {
    throw new ValidationError('Booking status filter is invalid');
  }
  return {
    status,
    page: parsedPage,
    limit: parsedLimit,
    offset: (parsedPage - 1) * parsedLimit,
  };
}

export async function listCustomerBookingHistory(customerId, filters) {
  const options = parseHistoryOptions(filters);
  const result = await getCustomerBookingHistory(customerId, options);
  return { ...result, page: options.page, limit: options.limit };
}

export async function listWorkerBookingHistory(workerProfileId, filters) {
  if (!workerProfileId) throw new NotFoundError('Worker profile not found');
  const options = parseHistoryOptions(filters);
  const result = await getWorkerBookingHistory(workerProfileId, options);
  return { ...result, page: options.page, limit: options.limit };
}

export async function getBookingForUser(customerId, bookingId) {
  const booking = await (isNaN(Number(bookingId))
    ? getBookingByPublicReference(bookingId)
    : getBookingById(bookingId));
  if (!booking || booking.customer_id !== customerId) {
    throw new NotFoundError('Booking not found');
  }
  return booking;
}

export async function cancelBookingByCustomer(customerId, bookingId) {
  const booking = typeof bookingId === 'string' && !/^\\d+$/.test(bookingId)
    ? await getBookingByPublicReference(bookingId)
    : await getBookingById(bookingId);
  if (!booking || booking.customer_id !== customerId) {
    throw new NotFoundError('Booking not found');
  }
  if (!['pending', 'confirmed'].includes(booking.status)) {
    throw new ValidationError('Booking cannot be cancelled at this stage');
  }
  await updateBookingStatus(bookingId, 'cancelled');
}

export async function createBookingForCustomer(customerId, payload) {
  const workerProfile = await getWorkerProfileById(payload.workerProfileId);
  if (!workerProfile) {
    throw new NotFoundError('Worker profile not found');
  }
  if (workerProfile.approval_status !== 'APPROVED' || workerProfile.is_verified !== 1) {
    throw new ForbiddenError('This worker is not approved to receive bookings');
  }

  const workerService = await getWorkerServiceById(payload.workerServiceId);
  if (!workerService || workerService.worker_profile_id !== workerProfile.id) {
    throw new NotFoundError('Worker service not found');
  }

  if (payload.serviceType === 'home' && !workerProfile.allows_home_service) {
    throw new ValidationError('Home service not available for this worker');
  }

  if (payload.addressId) {
    const address = await getAddressById(payload.addressId);
    if (!address || address.user_id !== customerId) {
      throw new ValidationError('Invalid customer address');
    }
  }

  const scheduledDate = payload.scheduledDate;
  const startTime = payload.startTime;
  const durationMinutes = payload.durationMinutes || workerService.duration_minutes;
  const startMinutes = toMinutes(startTime);
  const endMinutes = startMinutes + durationMinutes;
  const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;

  const existing = await getBookingsForWorkerOnDate(workerProfile.id, scheduledDate);
  for (const booking of existing) {
    const existingStart = toMinutes(booking.start_time);
    const existingEnd = toMinutes(booking.end_time);
    if (isTimeOverlap(existingStart, existingEnd, startMinutes, endMinutes)) {
      throw new ConflictError('Requested slot conflicts with another booking');
    }
  }

  const homeServiceFee = payload.serviceType === 'home' ? workerProfile.home_service_fee : 0.0;
  const totalAmount = Number(workerService.price) + Number(homeServiceFee);

  const pool = getPool();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    const publicReference = uuidv4();

    const [result] = await connection.query(
      `INSERT INTO bookings (
        customer_id,
        worker_profile_id,
        public_reference,
        status,
        payment_status,
        service_type,
        scheduled_date,
        start_time,
        end_time,
        service_price,
        home_service_fee,
        total_amount,
        address_id,
        notes
      ) VALUES (?, ?, ?, 'pending', 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customerId,
        workerProfile.id,
        publicReference,
        payload.serviceType,
        scheduledDate,
        startTime,
        endTime,
        workerService.price,
        homeServiceFee,
        totalAmount,
        payload.addressId || null,
        payload.notes || null,
      ]
    );

    await connection.query(
      `INSERT INTO booking_items (booking_id, service_id, service_name, service_price, duration_minutes)
       VALUES (?, ?, ?, ?, ?)`,
      [
        result.insertId,
        workerService.service_id,
        workerService.service_name,
        workerService.price,
        durationMinutes,
      ]
    );

    const [customerRows] = await connection.query(
      `SELECT first_name, last_name FROM users WHERE id = ? LIMIT 1`,
      [customerId]
    );
    const workerName = workerProfile.salon_name || 'your professional';
    const customerName = [customerRows[0]?.first_name, customerRows[0]?.last_name].filter(Boolean).join(' ')
      || 'A customer';

    await queueBookingNotifications(connection, {
      id: result.insertId,
      publicReference,
      customer_id: customerId,
      worker_user_id: workerProfile.user_id,
      worker_name: workerName,
      customer_name: customerName,
      scheduled_date: scheduledDate,
      start_time: startTime,
    });

    await connection.commit();
    const booking = await getBookingById(result.insertId);
    try {
      await processDueAppointmentNotifications();
    } catch (error) {
      console.error('[Appointment notifications] Immediate delivery could not start:', error);
    }
    return booking;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateBookingStatusByWorker(bookingId, status, workerProfileId) {
  const booking = typeof bookingId === 'string' && !/^\\d+$/.test(bookingId)
    ? await getBookingByPublicReference(bookingId)
    : await getBookingById(bookingId);
  if (!booking) {
    throw new NotFoundError('Booking not found');
  }
  if (booking.worker_profile_id !== workerProfileId) {
    throw new ForbiddenError('Cannot update booking for another worker');
  }

  const allowedTransitions = {
    pending: ['confirmed', 'rejected', 'cancelled'],
    confirmed: ['completed', 'cancelled'],
    rejected: [],
    completed: [],
    cancelled: [],
  };

  if (!allowedTransitions[booking.status]?.includes(status)) {
    throw new ValidationError('Invalid booking status transition');
  }

  await updateBookingStatus(bookingId, status);
}

export async function markBookingPaid(bookingId) {
  await updateBookingPaymentStatus(bookingId, 'paid');
}
