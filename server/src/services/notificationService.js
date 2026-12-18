import {
  getNotificationsForUser as getPersistedNotifications,
  markAllNotificationsRead as markPersistedNotificationsRead,
  markNotificationRead as markPersistedNotificationRead,
} from '../repositories/notificationRepository.js';
import { getBookingsByCustomer } from '../repositories/bookingRepository.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

export async function getNotificationsForUser(user) {
  const persisted = await getPersistedNotifications(user.userId);
  const notifications = [];
  const now = new Date();
  const today = now.toISOString().slice(0, 10);

  if (user.role === 'customer') {
    const pendingPayments = await getBookingsByCustomer(user.userId, 'confirmed');
    for (const booking of pendingPayments.filter((b) => b.payment_status !== 'paid')) {
      notifications.push({
        type: 'billing',
        title: 'Payment required',
        message: `Booking ${booking.public_reference} is confirmed but still requires payment of RWF ${Number(booking.total_amount).toLocaleString('en-RW', { maximumFractionDigits: 0 })}.`,
        created_at: booking.created_at,
      });
    }
  }

  if (user.role === 'admin') {
    notifications.push({
      type: 'system',
      title: 'Admin summary available',
      message: 'View the admin dashboard for active metrics and latest system activity.',
      created_at: today,
    });
  }

  return [
    ...notifications.map((item) => ({
      ...item,
      metadata: item.metadata || null,
      read_status: 'read',
    })),
    ...persisted,
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function markNotificationRead(userId, notificationId) {
  const id = Number(notificationId);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new ValidationError('Notification ID must be a positive integer');
  }
  const updated = await markPersistedNotificationRead(userId, id);
  if (!updated) throw new NotFoundError('Notification not found');
}

export async function markAllNotificationsRead(userId) {
  return markPersistedNotificationsRead(userId);
}
