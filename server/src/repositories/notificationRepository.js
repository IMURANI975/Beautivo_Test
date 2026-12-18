import { getPool } from '../config/database.js';

export async function createNotification({ userId, type, title, message, metadata, dedupeKey = null }) {
  const [result] = await getPool().query(
    `INSERT IGNORE INTO notifications (user_id, type, title, message, metadata, dedupe_key)
       VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, type, title, message, metadata ? JSON.stringify(metadata) : null, dedupeKey]
  );
  if (result.insertId) return getNotificationById(result.insertId);

  if (dedupeKey) {
    const [rows] = await getPool().query(
      `SELECT * FROM notifications WHERE user_id = ? AND dedupe_key = ? LIMIT 1`,
      [userId, dedupeKey]
    );
    return rows[0] || null;
  }
  return null;
}

export async function getNotificationById(id) {
  const [rows] = await getPool().query(`SELECT * FROM notifications WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

export async function getNotificationsForUser(userId) {
  const [rows] = await getPool().query(
    `SELECT id, type, title, message, metadata, read_status, created_at
     FROM notifications
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT 50`,
    [userId]
  );
  return rows.map((notification) => ({
    ...notification,
    metadata: notification.metadata == null
      ? null
      : typeof notification.metadata === 'string'
        ? JSON.parse(notification.metadata)
        : notification.metadata,
  }));
}

export async function markNotificationRead(userId, notificationId) {
  const [result] = await getPool().query(
    `UPDATE notifications
     SET read_status = 'read'
     WHERE id = ? AND user_id = ?`,
    [notificationId, userId]
  );
  return result.affectedRows > 0;
}

export async function markAllNotificationsRead(userId) {
  const [result] = await getPool().query(
    `UPDATE notifications
     SET read_status = 'read'
     WHERE user_id = ? AND read_status = 'unread'`,
    [userId]
  );
  return result.affectedRows;
}
