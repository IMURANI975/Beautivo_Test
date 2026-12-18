import { getPool } from '../config/database.js';

export async function createPayment({ bookingId, amount, provider, providerPaymentId, status, metadata }) {
  const [result] = await getPool().query(
    `INSERT INTO payments (booking_id, amount, currency, status, provider, provider_payment_id, metadata)
     VALUES (?, ?, 'RWF', ?, ?, ?, ?)`,
    [bookingId, amount, status, provider, providerPaymentId || null, metadata ? JSON.stringify(metadata) : null]
  );
  return getPaymentById(result.insertId);
}

export async function getPaymentById(id) {
  const [rows] = await getPool().query(`SELECT * FROM payments WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

export async function getPaymentByBookingId(bookingId) {
  const [rows] = await getPool().query(`SELECT * FROM payments WHERE booking_id = ? ORDER BY created_at DESC`, [bookingId]);
  return rows;
}

export async function updatePaymentStatus(id, status) {
  await getPool().query(`UPDATE payments SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [status, id]);
}

export async function getLatestPaymentForBookingId(bookingId) {
  const [rows] = await getPool().query(
    `SELECT * FROM payments WHERE booking_id = ? ORDER BY created_at DESC LIMIT 1`,
    [bookingId]
  );
  return rows[0] || null;
}
