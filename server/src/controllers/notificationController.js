import {
  getNotificationsForUser,
  markAllNotificationsRead as markAllForUser,
  markNotificationRead as markForUser,
} from '../services/notificationService.js';

export async function getNotifications(req, res) {
  const data = await getNotificationsForUser(req.user);
  res.json({ success: true, data });
}

export async function markNotificationRead(req, res) {
  await markForUser(req.user.userId, req.params.id);
  res.json({ success: true, data: { id: Number(req.params.id), read_status: 'read' } });
}

export async function markAllNotificationsRead(req, res) {
  const updatedCount = await markAllForUser(req.user.userId);
  res.json({ success: true, data: { updatedCount } });
}
